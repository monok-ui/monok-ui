/* Generated from tokens.json. */
import type { ColorMode, DesignPackModeTokens } from '@monok-ui/tokens';

export const designPackTokens = {
  "designId": "solid",
  "name": "Sculpted Solid",
  "defaultPreset": "crisp",
  "presets": {
    "crisp": {
      "light": {
        "colors": {
          "canvas": "#F2F3F7",
          "surface": "#FFFFFF",
          "hover": "#F7F8FA",
          "well": "#ECEEF2",
          "fgPrimary": "#111318",
          "fgSecondary": "#5D6472",
          "fgMuted": "#6B7280",
          "accent": "#007AFF",
          "actionBackground": "#0062D6",
          "actionTop": "#0B6BE0",
          "actionBottom": "#0055BF",
          "actionForeground": "#FFFFFF",
          "actionSoft": "#EBF4FF",
          "inkTop": "#272A33",
          "inkBottom": "#14161B",
          "inkForeground": "#FFFFFF",
          "successAccent": "#24B45A",
          "successBackground": "#14803C",
          "successTop": "#168740",
          "successBottom": "#116F34",
          "successForeground": "#FFFFFF",
          "successSoft": "#E9F9EF",
          "amber": "#D97706",
          "amberSoft": "#FEF5E6",
          "violet": "#4F46E5",
          "violetSoft": "#EEF0FF",
          "hairline": "rgba(17, 19, 24, 0.065)",
          "border": "rgba(17, 19, 24, 0.08)",
          "backdrop": "rgba(17, 19, 24, 0.42)",
          "danger": "#C4341E",
          "controlBorder": "#868D9B",
          "actionText": "#0062D6"
        },
        "radii": {
          "card": 22,
          "inner": 13,
          "button": 9999,
          "control": 12,
          "pill": 9999
        },
        "spacing": {
          "1": 4,
          "2": 8,
          "3": 12,
          "4": 16,
          "5": 20,
          "6": 24
        },
        "typography": {
          "fontSans": "system-ui, -apple-system, \"Segoe UI\", Roboto, \"PingFang SC\", \"Microsoft YaHei\", sans-serif",
          "sizes": {
            "xs": 11,
            "sm": 12.5,
            "md": 14,
            "lg": 16,
            "xl": 22
          }
        },
        "elevations": {
          "card": {
            "css": "0 0.5px 1px rgba(17, 19, 24, 0.05), 0 2px 6px rgba(17, 19, 24, 0.03), 0 12px 28px -12px rgba(17, 19, 24, 0.09)",
            "rn": {
              "shadowColor": "#111318",
              "shadowOffset": {
                "width": 0,
                "height": 6
              },
              "shadowOpacity": 0.08,
              "shadowRadius": 16,
              "elevation": 3
            }
          },
          "floating": {
            "css": "0 0.5px 1px rgba(17, 19, 24, 0.06), 0 8px 24px -6px rgba(17, 19, 24, 0.14)",
            "rn": {
              "shadowColor": "#111318",
              "shadowOffset": {
                "width": 0,
                "height": 10
              },
              "shadowOpacity": 0.14,
              "shadowRadius": 22,
              "elevation": 8
            }
          },
          "primaryButton": {
            "css": "0 1px 2px rgba(0, 60, 140, 0.22), 0 6px 14px -4px rgba(0, 98, 214, 0.42), inset 0 1px 0.5px rgba(255, 255, 255, 0.32), inset 0 -1px 0.5px rgba(0, 0, 0, 0.16)",
            "rn": {
              "shadowColor": "#0062D6",
              "shadowOffset": {
                "width": 0,
                "height": 4
              },
              "shadowOpacity": 0.28,
              "shadowRadius": 10,
              "elevation": 4
            }
          },
          "inkButton": {
            "css": "0 1px 2px rgba(0, 0, 0, 0.22), 0 6px 14px -4px rgba(17, 19, 24, 0.34), inset 0 1px 0.5px rgba(255, 255, 255, 0.18), inset 0 -1px 0.5px rgba(0, 0, 0, 0.3)",
            "rn": {
              "shadowColor": "#111318",
              "shadowOffset": {
                "width": 0,
                "height": 4
              },
              "shadowOpacity": 0.24,
              "shadowRadius": 10,
              "elevation": 4
            }
          },
          "thumb": {
            "css": "0 0.5px 1px rgba(0, 0, 0, 0.14), 0 3px 7px rgba(0, 0, 0, 0.2)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 2
              },
              "shadowOpacity": 0.2,
              "shadowRadius": 4,
              "elevation": 3
            }
          },
          "groove": "inset 0 1px 2.5px rgba(17, 19, 24, 0.12)"
        },
        "motion": {
          "snappy": {
            "cssEasing": "cubic-bezier(0.22, 1, 0.36, 1)",
            "durationMs": 240,
            "rn": {
              "damping": 24,
              "stiffness": 320,
              "mass": 0.9
            }
          },
          "bouncy": {
            "cssEasing": "cubic-bezier(0.34, 1.48, 0.64, 1)",
            "durationMs": 360,
            "rn": {
              "damping": 18,
              "stiffness": 280,
              "mass": 0.85
            }
          },
          "sheet": {
            "cssEasing": "cubic-bezier(0.32, 0.72, 0, 1)",
            "durationMs": 440,
            "rn": {
              "damping": 28,
              "stiffness": 260,
              "mass": 1
            }
          }
        }
      },
      "dark": {
        "colors": {
          "canvas": "#111216",
          "surface": "#1B1D24",
          "hover": "#22252E",
          "well": "#272B35",
          "fgPrimary": "#F5F6FA",
          "fgSecondary": "#9EA5B5",
          "fgMuted": "#8A91A3",
          "accent": "#0A84FF",
          "actionBackground": "#0563D6",
          "actionTop": "#0B6EE3",
          "actionBottom": "#0056C2",
          "actionForeground": "#FFFFFF",
          "actionSoft": "#172B47",
          "inkTop": "#FFFFFF",
          "inkBottom": "#E7E9F0",
          "inkForeground": "#111216",
          "successAccent": "#30D158",
          "successBackground": "#14803C",
          "successTop": "#168740",
          "successBottom": "#116F34",
          "successForeground": "#FFFFFF",
          "successSoft": "#142D1E",
          "amber": "#FF9F0A",
          "amberSoft": "#302412",
          "violet": "#818CF8",
          "violetSoft": "#1F2242",
          "hairline": "rgba(255, 255, 255, 0.065)",
          "border": "rgba(255, 255, 255, 0.08)",
          "backdrop": "rgba(0, 0, 0, 0.62)",
          "danger": "#FF8370",
          "controlBorder": "#6B7284",
          "actionText": "#6BB1FF"
        },
        "radii": {
          "card": 22,
          "inner": 13,
          "button": 9999,
          "control": 12,
          "pill": 9999
        },
        "spacing": {
          "1": 4,
          "2": 8,
          "3": 12,
          "4": 16,
          "5": 20,
          "6": 24
        },
        "typography": {
          "fontSans": "system-ui, -apple-system, \"Segoe UI\", Roboto, \"PingFang SC\", \"Microsoft YaHei\", sans-serif",
          "sizes": {
            "xs": 11,
            "sm": 12.5,
            "md": 14,
            "lg": 16,
            "xl": 22
          }
        },
        "elevations": {
          "card": {
            "css": "0 1px 2px rgba(0, 0, 0, 0.35), 0 12px 28px -12px rgba(0, 0, 0, 0.6), inset 0 0.5px 0 rgba(255, 255, 255, 0.08)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 8
              },
              "shadowOpacity": 0.45,
              "shadowRadius": 18,
              "elevation": 5
            }
          },
          "floating": {
            "css": "0 10px 28px -6px rgba(0, 0, 0, 0.65), inset 0 0.5px 0 rgba(255, 255, 255, 0.1)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 12
              },
              "shadowOpacity": 0.55,
              "shadowRadius": 24,
              "elevation": 10
            }
          },
          "primaryButton": {
            "css": "0 1px 2px rgba(0, 40, 110, 0.38), 0 6px 14px -4px rgba(5, 99, 214, 0.48), inset 0 1px 0.5px rgba(255, 255, 255, 0.24), inset 0 -1px 0.5px rgba(0, 0, 0, 0.25)",
            "rn": {
              "shadowColor": "#0563D6",
              "shadowOffset": {
                "width": 0,
                "height": 4
              },
              "shadowOpacity": 0.35,
              "shadowRadius": 10,
              "elevation": 4
            }
          },
          "inkButton": {
            "css": "0 1px 2px rgba(0, 0, 0, 0.32), 0 6px 14px -4px rgba(0, 0, 0, 0.45), inset 0 1px 0.5px rgba(255, 255, 255, 0.6)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 4
              },
              "shadowOpacity": 0.32,
              "shadowRadius": 10,
              "elevation": 4
            }
          },
          "thumb": {
            "css": "0 0.5px 1px rgba(0, 0, 0, 0.22), 0 3px 7px rgba(0, 0, 0, 0.35)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 2
              },
              "shadowOpacity": 0.3,
              "shadowRadius": 4,
              "elevation": 3
            }
          },
          "groove": "inset 0 1px 3px rgba(0, 0, 0, 0.45)"
        },
        "motion": {
          "snappy": {
            "cssEasing": "cubic-bezier(0.22, 1, 0.36, 1)",
            "durationMs": 240,
            "rn": {
              "damping": 24,
              "stiffness": 320,
              "mass": 0.9
            }
          },
          "bouncy": {
            "cssEasing": "cubic-bezier(0.34, 1.48, 0.64, 1)",
            "durationMs": 360,
            "rn": {
              "damping": 18,
              "stiffness": 280,
              "mass": 0.85
            }
          },
          "sheet": {
            "cssEasing": "cubic-bezier(0.32, 0.72, 0, 1)",
            "durationMs": 440,
            "rn": {
              "damping": 28,
              "stiffness": 260,
              "mass": 1
            }
          }
        }
      }
    },
    "matte": {
      "light": {
        "colors": {
          "canvas": "#EAECEF",
          "surface": "#FFFFFF",
          "hover": "#F5F6F8",
          "well": "#E5E7EC",
          "fgPrimary": "#0F1116",
          "fgSecondary": "#525866",
          "fgMuted": "#6B7280",
          "accent": "#2563EB",
          "actionBackground": "#1D54D4",
          "actionTop": "#235EE0",
          "actionBottom": "#1748BD",
          "actionForeground": "#FFFFFF",
          "actionSoft": "#E8F0FE",
          "inkTop": "#272A33",
          "inkBottom": "#14161B",
          "inkForeground": "#FFFFFF",
          "successAccent": "#24B45A",
          "successBackground": "#14803C",
          "successTop": "#168740",
          "successBottom": "#116F34",
          "successForeground": "#FFFFFF",
          "successSoft": "#E9F9EF",
          "amber": "#D97706",
          "amberSoft": "#FEF5E6",
          "violet": "#4F46E5",
          "violetSoft": "#EEF0FF",
          "hairline": "rgba(15, 17, 22, 0.07)",
          "border": "rgba(15, 17, 22, 0.085)",
          "backdrop": "rgba(15, 17, 22, 0.45)",
          "danger": "#C4341E",
          "controlBorder": "#868D9B",
          "actionText": "#1D54D4"
        },
        "radii": {
          "card": 18,
          "inner": 11,
          "button": 12,
          "control": 10,
          "pill": 9999
        },
        "spacing": {
          "1": 4,
          "2": 8,
          "3": 12,
          "4": 16,
          "5": 20,
          "6": 24
        },
        "typography": {
          "fontSans": "system-ui, -apple-system, \"Segoe UI\", Roboto, \"PingFang SC\", \"Microsoft YaHei\", sans-serif",
          "sizes": {
            "xs": 11,
            "sm": 12.5,
            "md": 14,
            "lg": 16,
            "xl": 22
          }
        },
        "elevations": {
          "card": {
            "css": "0 0.5px 1px rgba(15, 17, 22, 0.05), 0 2px 6px rgba(15, 17, 22, 0.03), 0 12px 28px -12px rgba(15, 17, 22, 0.09)",
            "rn": {
              "shadowColor": "#0F1116",
              "shadowOffset": {
                "width": 0,
                "height": 6
              },
              "shadowOpacity": 0.08,
              "shadowRadius": 16,
              "elevation": 3
            }
          },
          "floating": {
            "css": "0 0.5px 1px rgba(15, 17, 22, 0.06), 0 8px 24px -6px rgba(15, 17, 22, 0.14)",
            "rn": {
              "shadowColor": "#0F1116",
              "shadowOffset": {
                "width": 0,
                "height": 10
              },
              "shadowOpacity": 0.14,
              "shadowRadius": 22,
              "elevation": 8
            }
          },
          "primaryButton": {
            "css": "0 1px 2px rgba(20, 50, 140, 0.22), 0 6px 14px -4px rgba(29, 84, 212, 0.38), inset 0 1px 0.5px rgba(255, 255, 255, 0.28), inset 0 -1px 0.5px rgba(0, 0, 0, 0.16)",
            "rn": {
              "shadowColor": "#1D54D4",
              "shadowOffset": {
                "width": 0,
                "height": 4
              },
              "shadowOpacity": 0.28,
              "shadowRadius": 10,
              "elevation": 4
            }
          },
          "inkButton": {
            "css": "0 1px 2px rgba(0, 0, 0, 0.22), 0 6px 14px -4px rgba(15, 17, 22, 0.34), inset 0 1px 0.5px rgba(255, 255, 255, 0.18), inset 0 -1px 0.5px rgba(0, 0, 0, 0.3)",
            "rn": {
              "shadowColor": "#0F1116",
              "shadowOffset": {
                "width": 0,
                "height": 4
              },
              "shadowOpacity": 0.24,
              "shadowRadius": 10,
              "elevation": 4
            }
          },
          "thumb": {
            "css": "0 0.5px 1px rgba(0, 0, 0, 0.14), 0 3px 7px rgba(0, 0, 0, 0.2)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 2
              },
              "shadowOpacity": 0.2,
              "shadowRadius": 4,
              "elevation": 3
            }
          },
          "groove": "inset 0 1px 2.5px rgba(15, 17, 22, 0.12)"
        },
        "motion": {
          "snappy": {
            "cssEasing": "cubic-bezier(0.22, 1, 0.36, 1)",
            "durationMs": 240,
            "rn": {
              "damping": 24,
              "stiffness": 320,
              "mass": 0.9
            }
          },
          "bouncy": {
            "cssEasing": "cubic-bezier(0.34, 1.48, 0.64, 1)",
            "durationMs": 360,
            "rn": {
              "damping": 18,
              "stiffness": 280,
              "mass": 0.85
            }
          },
          "sheet": {
            "cssEasing": "cubic-bezier(0.32, 0.72, 0, 1)",
            "durationMs": 440,
            "rn": {
              "damping": 28,
              "stiffness": 260,
              "mass": 1
            }
          }
        }
      },
      "dark": {
        "colors": {
          "canvas": "#0A0B0E",
          "surface": "#15171D",
          "hover": "#1C1F27",
          "well": "#232731",
          "fgPrimary": "#F7F8FB",
          "fgSecondary": "#989FAD",
          "fgMuted": "#8A91A3",
          "accent": "#3B82F6",
          "actionBackground": "#1D54D4",
          "actionTop": "#235EE0",
          "actionBottom": "#1748BD",
          "actionForeground": "#FFFFFF",
          "actionSoft": "#152542",
          "inkTop": "#FFFFFF",
          "inkBottom": "#E4E7EE",
          "inkForeground": "#0A0B0E",
          "successAccent": "#30D158",
          "successBackground": "#14803C",
          "successTop": "#168740",
          "successBottom": "#116F34",
          "successForeground": "#FFFFFF",
          "successSoft": "#142D1E",
          "amber": "#FF9F0A",
          "amberSoft": "#302412",
          "violet": "#818CF8",
          "violetSoft": "#1F2242",
          "hairline": "rgba(255, 255, 255, 0.065)",
          "border": "rgba(255, 255, 255, 0.085)",
          "backdrop": "rgba(0, 0, 0, 0.68)",
          "danger": "#FF8370",
          "controlBorder": "#6B7284",
          "actionText": "#8FB4FF"
        },
        "radii": {
          "card": 18,
          "inner": 11,
          "button": 12,
          "control": 10,
          "pill": 9999
        },
        "spacing": {
          "1": 4,
          "2": 8,
          "3": 12,
          "4": 16,
          "5": 20,
          "6": 24
        },
        "typography": {
          "fontSans": "system-ui, -apple-system, \"Segoe UI\", Roboto, \"PingFang SC\", \"Microsoft YaHei\", sans-serif",
          "sizes": {
            "xs": 11,
            "sm": 12.5,
            "md": 14,
            "lg": 16,
            "xl": 22
          }
        },
        "elevations": {
          "card": {
            "css": "0 1px 2px rgba(0, 0, 0, 0.4), 0 12px 28px -12px rgba(0, 0, 0, 0.65), inset 0 0.5px 0 rgba(255, 255, 255, 0.08)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 8
              },
              "shadowOpacity": 0.48,
              "shadowRadius": 18,
              "elevation": 5
            }
          },
          "floating": {
            "css": "0 10px 28px -6px rgba(0, 0, 0, 0.7), inset 0 0.5px 0 rgba(255, 255, 255, 0.1)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 12
              },
              "shadowOpacity": 0.58,
              "shadowRadius": 24,
              "elevation": 10
            }
          },
          "primaryButton": {
            "css": "0 1px 2px rgba(0, 0, 0, 0.42), 0 6px 14px -4px rgba(29, 84, 212, 0.48), inset 0 1px 0.5px rgba(255, 255, 255, 0.24)",
            "rn": {
              "shadowColor": "#1D54D4",
              "shadowOffset": {
                "width": 0,
                "height": 4
              },
              "shadowOpacity": 0.36,
              "shadowRadius": 10,
              "elevation": 4
            }
          },
          "inkButton": {
            "css": "0 1px 2px rgba(0, 0, 0, 0.35), 0 6px 14px -4px rgba(0, 0, 0, 0.48), inset 0 1px 0.5px rgba(255, 255, 255, 0.65)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 4
              },
              "shadowOpacity": 0.32,
              "shadowRadius": 10,
              "elevation": 4
            }
          },
          "thumb": {
            "css": "0 0.5px 1px rgba(0, 0, 0, 0.22), 0 3px 7px rgba(0, 0, 0, 0.35)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 2
              },
              "shadowOpacity": 0.3,
              "shadowRadius": 4,
              "elevation": 3
            }
          },
          "groove": "inset 0 1px 3px rgba(0, 0, 0, 0.5)"
        },
        "motion": {
          "snappy": {
            "cssEasing": "cubic-bezier(0.22, 1, 0.36, 1)",
            "durationMs": 240,
            "rn": {
              "damping": 24,
              "stiffness": 320,
              "mass": 0.9
            }
          },
          "bouncy": {
            "cssEasing": "cubic-bezier(0.34, 1.48, 0.64, 1)",
            "durationMs": 360,
            "rn": {
              "damping": 18,
              "stiffness": 280,
              "mass": 0.85
            }
          },
          "sheet": {
            "cssEasing": "cubic-bezier(0.32, 0.72, 0, 1)",
            "durationMs": 440,
            "rn": {
              "damping": 28,
              "stiffness": 260,
              "mass": 1
            }
          }
        }
      }
    },
    "warm": {
      "light": {
        "colors": {
          "canvas": "#F4F1EA",
          "surface": "#FFFFFF",
          "hover": "#FAF8F4",
          "well": "#EAE5DC",
          "fgPrimary": "#1C1917",
          "fgSecondary": "#625B53",
          "fgMuted": "#7D756C",
          "accent": "#E54D35",
          "actionBackground": "#C4341E",
          "actionTop": "#CE3C25",
          "actionBottom": "#B32C18",
          "actionForeground": "#FFFFFF",
          "actionSoft": "#FDECE9",
          "inkTop": "#302B27",
          "inkBottom": "#1A1715",
          "inkForeground": "#FAF8F5",
          "successAccent": "#168A47",
          "successBackground": "#147A3C",
          "successTop": "#168740",
          "successBottom": "#106B34",
          "successForeground": "#FFFFFF",
          "successSoft": "#E8F6EE",
          "amber": "#D97706",
          "amberSoft": "#FEF5E6",
          "violet": "#4F46E5",
          "violetSoft": "#EEF0FF",
          "hairline": "rgba(28, 25, 23, 0.068)",
          "border": "rgba(28, 25, 23, 0.08)",
          "backdrop": "rgba(28, 25, 23, 0.42)",
          "danger": "#C4341E",
          "controlBorder": "#868D9B",
          "actionText": "#C4341E"
        },
        "radii": {
          "card": 24,
          "inner": 14,
          "button": 9999,
          "control": 13,
          "pill": 9999
        },
        "spacing": {
          "1": 4,
          "2": 8,
          "3": 12,
          "4": 16,
          "5": 20,
          "6": 24
        },
        "typography": {
          "fontSans": "system-ui, -apple-system, \"Segoe UI\", Roboto, \"PingFang SC\", \"Microsoft YaHei\", sans-serif",
          "sizes": {
            "xs": 11,
            "sm": 12.5,
            "md": 14,
            "lg": 16,
            "xl": 22
          }
        },
        "elevations": {
          "card": {
            "css": "0 0.5px 1px rgba(28, 25, 23, 0.05), 0 2px 6px rgba(28, 25, 23, 0.03), 0 12px 28px -12px rgba(28, 25, 23, 0.09)",
            "rn": {
              "shadowColor": "#1C1917",
              "shadowOffset": {
                "width": 0,
                "height": 6
              },
              "shadowOpacity": 0.08,
              "shadowRadius": 16,
              "elevation": 3
            }
          },
          "floating": {
            "css": "0 0.5px 1px rgba(28, 25, 23, 0.06), 0 8px 24px -6px rgba(28, 25, 23, 0.14)",
            "rn": {
              "shadowColor": "#1C1917",
              "shadowOffset": {
                "width": 0,
                "height": 10
              },
              "shadowOpacity": 0.14,
              "shadowRadius": 22,
              "elevation": 8
            }
          },
          "primaryButton": {
            "css": "0 1px 2px rgba(150, 35, 18, 0.24), 0 6px 14px -4px rgba(196, 52, 30, 0.4), inset 0 1px 0.5px rgba(255, 255, 255, 0.28), inset 0 -1px 0.5px rgba(0, 0, 0, 0.16)",
            "rn": {
              "shadowColor": "#C4341E",
              "shadowOffset": {
                "width": 0,
                "height": 4
              },
              "shadowOpacity": 0.3,
              "shadowRadius": 10,
              "elevation": 4
            }
          },
          "inkButton": {
            "css": "0 1px 2px rgba(0, 0, 0, 0.22), 0 6px 14px -4px rgba(28, 25, 23, 0.34), inset 0 1px 0.5px rgba(255, 255, 255, 0.18), inset 0 -1px 0.5px rgba(0, 0, 0, 0.3)",
            "rn": {
              "shadowColor": "#1C1917",
              "shadowOffset": {
                "width": 0,
                "height": 4
              },
              "shadowOpacity": 0.24,
              "shadowRadius": 10,
              "elevation": 4
            }
          },
          "thumb": {
            "css": "0 0.5px 1px rgba(0, 0, 0, 0.14), 0 3px 7px rgba(0, 0, 0, 0.2)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 2
              },
              "shadowOpacity": 0.2,
              "shadowRadius": 4,
              "elevation": 3
            }
          },
          "groove": "inset 0 1px 2.5px rgba(28, 25, 23, 0.12)"
        },
        "motion": {
          "snappy": {
            "cssEasing": "cubic-bezier(0.22, 1, 0.36, 1)",
            "durationMs": 240,
            "rn": {
              "damping": 24,
              "stiffness": 320,
              "mass": 0.9
            }
          },
          "bouncy": {
            "cssEasing": "cubic-bezier(0.34, 1.48, 0.64, 1)",
            "durationMs": 360,
            "rn": {
              "damping": 18,
              "stiffness": 280,
              "mass": 0.85
            }
          },
          "sheet": {
            "cssEasing": "cubic-bezier(0.32, 0.72, 0, 1)",
            "durationMs": 440,
            "rn": {
              "damping": 28,
              "stiffness": 260,
              "mass": 1
            }
          }
        }
      },
      "dark": {
        "colors": {
          "canvas": "#151311",
          "surface": "#1F1C19",
          "hover": "#27231F",
          "well": "#2E2924",
          "fgPrimary": "#F7F4EE",
          "fgSecondary": "#ADA59A",
          "fgMuted": "#8A91A3",
          "accent": "#F25C43",
          "actionBackground": "#C4341E",
          "actionTop": "#CE3C25",
          "actionBottom": "#B32C18",
          "actionForeground": "#FFFFFF",
          "actionSoft": "#381F1A",
          "inkTop": "#FBF9F5",
          "inkBottom": "#E8E2D8",
          "inkForeground": "#151311",
          "successAccent": "#30D158",
          "successBackground": "#147A3C",
          "successTop": "#168740",
          "successBottom": "#106B34",
          "successForeground": "#FFFFFF",
          "successSoft": "#142D1E",
          "amber": "#FF9F0A",
          "amberSoft": "#302412",
          "violet": "#818CF8",
          "violetSoft": "#1F2242",
          "hairline": "rgba(247, 244, 238, 0.068)",
          "border": "rgba(247, 244, 238, 0.085)",
          "backdrop": "rgba(0, 0, 0, 0.65)",
          "danger": "#FF8370",
          "controlBorder": "#6B7284",
          "actionText": "#FF9A85"
        },
        "radii": {
          "card": 24,
          "inner": 14,
          "button": 9999,
          "control": 13,
          "pill": 9999
        },
        "spacing": {
          "1": 4,
          "2": 8,
          "3": 12,
          "4": 16,
          "5": 20,
          "6": 24
        },
        "typography": {
          "fontSans": "system-ui, -apple-system, \"Segoe UI\", Roboto, \"PingFang SC\", \"Microsoft YaHei\", sans-serif",
          "sizes": {
            "xs": 11,
            "sm": 12.5,
            "md": 14,
            "lg": 16,
            "xl": 22
          }
        },
        "elevations": {
          "card": {
            "css": "0 1px 2px rgba(0, 0, 0, 0.38), 0 12px 28px -12px rgba(0, 0, 0, 0.62), inset 0 0.5px 0 rgba(255, 255, 255, 0.08)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 8
              },
              "shadowOpacity": 0.45,
              "shadowRadius": 18,
              "elevation": 5
            }
          },
          "floating": {
            "css": "0 10px 28px -6px rgba(0, 0, 0, 0.68), inset 0 0.5px 0 rgba(255, 255, 255, 0.1)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 12
              },
              "shadowOpacity": 0.55,
              "shadowRadius": 24,
              "elevation": 10
            }
          },
          "primaryButton": {
            "css": "0 1px 2px rgba(0, 0, 0, 0.38), 0 6px 14px -4px rgba(196, 52, 30, 0.45), inset 0 1px 0.5px rgba(255, 255, 255, 0.24)",
            "rn": {
              "shadowColor": "#C4341E",
              "shadowOffset": {
                "width": 0,
                "height": 4
              },
              "shadowOpacity": 0.35,
              "shadowRadius": 10,
              "elevation": 4
            }
          },
          "inkButton": {
            "css": "0 1px 2px rgba(0, 0, 0, 0.32), 0 6px 14px -4px rgba(0, 0, 0, 0.45), inset 0 1px 0.5px rgba(255, 255, 255, 0.6)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 4
              },
              "shadowOpacity": 0.3,
              "shadowRadius": 10,
              "elevation": 4
            }
          },
          "thumb": {
            "css": "0 0.5px 1px rgba(0, 0, 0, 0.22), 0 3px 7px rgba(0, 0, 0, 0.35)",
            "rn": {
              "shadowColor": "#000000",
              "shadowOffset": {
                "width": 0,
                "height": 2
              },
              "shadowOpacity": 0.3,
              "shadowRadius": 4,
              "elevation": 3
            }
          },
          "groove": "inset 0 1px 3px rgba(0, 0, 0, 0.48)"
        },
        "motion": {
          "snappy": {
            "cssEasing": "cubic-bezier(0.22, 1, 0.36, 1)",
            "durationMs": 240,
            "rn": {
              "damping": 24,
              "stiffness": 320,
              "mass": 0.9
            }
          },
          "bouncy": {
            "cssEasing": "cubic-bezier(0.34, 1.48, 0.64, 1)",
            "durationMs": 360,
            "rn": {
              "damping": 18,
              "stiffness": 280,
              "mass": 0.85
            }
          },
          "sheet": {
            "cssEasing": "cubic-bezier(0.32, 0.72, 0, 1)",
            "durationMs": 440,
            "rn": {
              "damping": 28,
              "stiffness": 260,
              "mass": 1
            }
          }
        }
      }
    }
  }
} as const;

export type SolidPresetName = 'crisp' | 'matte' | 'warm';

export function resolveDesignPackTokens(
  preset: string = 'crisp',
  mode: ColorMode = 'light'
): DesignPackModeTokens {
  const presets = designPackTokens.presets as unknown as Record<string, Record<string, DesignPackModeTokens>>;
  const bucket = presets[preset] ?? presets['crisp']!;
  return (bucket[mode] ?? bucket.light)!;
}
