package monok.core

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities

enum class NetworkTransport(val wireName: String) {
    WIFI("wifi"),
    CELLULAR("cellular"),
    ETHERNET("ethernet"),
    OTHER("other"),
    NONE("none")
}

enum class NetworkReachability(val wireName: String) {
    ONLINE("online"),
    UNVALIDATED("unvalidated"),
    OFFLINE("offline")
}

data class NetworkSnapshot(
    val reachability: NetworkReachability,
    val transport: NetworkTransport,
    val isExpensive: Boolean = false,
    val isConstrained: Boolean = false
) {
    val shouldDegradeMedia: Boolean
        get() = reachability != NetworkReachability.ONLINE || isExpensive || isConstrained
}

/**
 * Pure JVM-testable classifier mirroring iOS `MonokNetworkService.classify`.
 * Distinguishes captive-portal/unvalidated networks from true offline states.
 */
fun classifyNetworkState(
    hasInternet: Boolean,
    isValidated: Boolean,
    transport: NetworkTransport,
    isMetered: Boolean,
    isConstrained: Boolean = false
): NetworkSnapshot {
    if (!hasInternet || transport == NetworkTransport.NONE) {
        return NetworkSnapshot(
            reachability = NetworkReachability.OFFLINE,
            transport = NetworkTransport.NONE,
            isExpensive = false,
            isConstrained = false
        )
    }
    return NetworkSnapshot(
        reachability = if (isValidated) NetworkReachability.ONLINE else NetworkReachability.UNVALIDATED,
        transport = transport,
        isExpensive = isMetered,
        isConstrained = isConstrained
    )
}

/**
 * Platform-native Android `ConnectivityManager` monitor with explicit unregister cleanup.
 * Zero AndroidX, React Native, or uni-app UTS imports.
 */
object MonokNetworkService {
    private var activeCallback: ConnectivityManager.NetworkCallback? = null

    fun currentSnapshot(context: Context?): NetworkSnapshot {
        val cm = context?.getSystemService(ConnectivityManager::class.java)
            ?: return NetworkSnapshot(NetworkReachability.OFFLINE, NetworkTransport.NONE)
        val caps = cm.getNetworkCapabilities(cm.activeNetwork)
            ?: return NetworkSnapshot(NetworkReachability.OFFLINE, NetworkTransport.NONE)
        return fromCapabilities(caps)
    }

    private fun fromCapabilities(caps: NetworkCapabilities): NetworkSnapshot {
        val hasInternet = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
        val isValidated = caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
        val isMetered = !caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED)
        val transport = when {
            caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> NetworkTransport.WIFI
            caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> NetworkTransport.CELLULAR
            caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) -> NetworkTransport.ETHERNET
            hasInternet -> NetworkTransport.OTHER
            else -> NetworkTransport.NONE
        }
        return classifyNetworkState(
            hasInternet = hasInternet,
            isValidated = isValidated,
            transport = transport,
            isMetered = isMetered
        )
    }

    fun start(context: Context?, onChange: (NetworkSnapshot) -> Unit) {
        stop(context)
        val cm = context?.getSystemService(ConnectivityManager::class.java) ?: return
        val cb = object : ConnectivityManager.NetworkCallback() {
            override fun onCapabilitiesChanged(network: Network, capabilities: NetworkCapabilities) {
                onChange(fromCapabilities(capabilities))
            }

            override fun onLost(network: Network) {
                onChange(NetworkSnapshot(NetworkReachability.OFFLINE, NetworkTransport.NONE))
            }
        }
        try {
            cm.registerDefaultNetworkCallback(cb)
            activeCallback = cb
        } catch (_: Throwable) {
            onChange(NetworkSnapshot(NetworkReachability.OFFLINE, NetworkTransport.NONE))
        }
    }

    fun stop(context: Context?) {
        val cb = activeCallback ?: return
        activeCallback = null
        val cm = context?.getSystemService(ConnectivityManager::class.java) ?: return
        try {
            cm.unregisterNetworkCallback(cb)
        } catch (_: Throwable) {
            // Already unregistered.
        }
    }
}
