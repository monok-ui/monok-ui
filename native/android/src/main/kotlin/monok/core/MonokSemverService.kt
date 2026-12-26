package monok.core

data class MonokParsedSemver(
    val major: Int,
    val minor: Int,
    val patch: Int,
    val prerelease: List<String>,
    val build: String?
) {
    val isPrerelease: Boolean get() = prerelease.isNotEmpty()
}

/**
 * Pure JVM-testable SemVer 2.0.0 parser & precedence comparator mirroring iOS
 * `MonokSemverService`. Ignores `+build` metadata; numeric prerelease identifiers
 * compare numerically and always sort lower than non-numeric identifiers.
 * Zero AndroidX, RN, or UTS imports.
 */
object MonokSemverService {
    fun parse(raw: String): MonokParsedSemver? {
        var s = raw.trim()
        if (s.startsWith("v") || s.startsWith("V")) s = s.substring(1)
        val plusIdx = s.indexOf('+')
        if (plusIdx >= 0 && plusIdx + 1 == s.length) return null
        val coreAndPre = if (plusIdx >= 0) s.substring(0, plusIdx) else s
        val build = if (plusIdx >= 0) s.substring(plusIdx + 1) else null
        if (build != null && build.split('.').any { it.isEmpty() }) return null

        val dashIdx = coreAndPre.indexOf('-')
        if (dashIdx >= 0 && dashIdx + 1 == coreAndPre.length) return null
        val coreStr = if (dashIdx >= 0) coreAndPre.substring(0, dashIdx) else coreAndPre
        val preStr = if (dashIdx >= 0) coreAndPre.substring(dashIdx + 1) else ""

        val coreParts = coreStr.split('.')
        if (coreParts.size != 3) return null
        val major = coreParts[0].toIntOrNull() ?: return null
        val minor = coreParts[1].toIntOrNull() ?: return null
        val patch = coreParts[2].toIntOrNull() ?: return null
        if (major < 0 || minor < 0 || patch < 0) return null

        val prerelease = if (preStr.isEmpty()) emptyList() else preStr.split('.')
        if (prerelease.any { it.isEmpty() }) return null
        return MonokParsedSemver(major, minor, patch, prerelease, build)
    }

    fun compare(lhsRaw: String, rhsRaw: String): Int? {
        val a = parse(lhsRaw) ?: return null
        val b = parse(rhsRaw) ?: return null
        if (a.major != b.major) return if (a.major < b.major) -1 else 1
        if (a.minor != b.minor) return if (a.minor < b.minor) -1 else 1
        if (a.patch != b.patch) return if (a.patch < b.patch) -1 else 1
        if (a.prerelease.isEmpty() && b.prerelease.isEmpty()) return 0
        if (a.prerelease.isEmpty()) return 1
        if (b.prerelease.isEmpty()) return -1

        val n = minOf(a.prerelease.size, b.prerelease.size)
        for (i in 0 until n) {
            val x = a.prerelease[i]
            val y = b.prerelease[i]
            if (x == y) continue
            val xNum = x.toIntOrNull()
            val yNum = y.toIntOrNull()
            if (xNum != null && yNum != null) return if (xNum < yNum) -1 else 1
            if (xNum != null) return -1
            if (yNum != null) return 1
            return if (x < y) -1 else 1
        }
        if (a.prerelease.size == b.prerelease.size) return 0
        return if (a.prerelease.size < b.prerelease.size) -1 else 1
    }
}
