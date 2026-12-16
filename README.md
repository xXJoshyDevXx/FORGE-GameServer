# FORGE GameServer

**FORGE GameServer** is the native Fortnite server component of FORGE, derived from [CoreV2](https://github.com/PongooDev/CoreV2). It provides server-side map loading, matchmaking integration and gameplay systems. Game files are not included. The FORGE launcher and backend are maintained separately.

> FORGE is an independent community project. It is not affiliated with, endorsed by, or supported by Epic Games.

**Please refer to the [Contributing](#contributing) section before posting an issue, Thank you!**

[Report a FORGE GameServer issue](https://github.com/xXJoshyDevXx/FORGE-GameServer/issues)

## [Download FORGE GameServer](https://github.com/xXJoshyDevXx/FORGE-GameServer/releases)

Looking for the original Core? Core V1 is still available at [PongooDev/Core](https://github.com/PongooDev/Core).

## Inherited upstream version support

These are upstream support claims, not independent FORGE gameplay verification.

| Status | Fortnite versions |
| --- | --- |
| Full support ✅ | 1.1 – 12.41 |
| In development 🚧 | 12.50 |

Upstream CoreV2 moves forward one build at a time and skips builds nobody has a copy of, so full support is always one range: every build from the first version to the last one listed. Fortnite 3.4, 4.3 and 12.20 are not supported: nobody has a copy of them, so the range skips them.

<details>
<summary>Every build by changelist</summary>

| Fortnite version | Build | Status |
| --- | --- | --- |
| 1.1 | Cert CL-3532353 | Full support ✅ |
| 1.2 | Release-Cert CL-3541083 | Full support ✅ |
| 1.7.2 | Release-Cert CL-3700114 | Full support ✅ |
| 1.8 | Release-Live CL-3724489 | Full support ✅ |
| 1.8.1 | Release-Cert CL-3729133 | Full support ✅ |
| 1.8.2 | Release-Cert CL-3741772 | Full support ✅ |
| 1.9 | Release-Live CL-3757339 | Full support ✅ |
| 1.9.1 | Release-Cert CL-3775276 | Full support ✅ |
| 1.10 | Release-Cert CL-3790078 | Full support ✅ |
| 1.11 | Release-Cert CL-3807424 | Full support ✅ |
| 2.1 | Release-Cert CL-3825894 | Full support ✅ |
| 2.2 | Release-Cert CL-3841827 | Full support ✅ |
| 2.3 | Release-Cert CL-3847564 | Full support ✅ |
| 2.4 | Release-Cert CL-3858292 | Full support ✅ |
| 2.4.2 | Release-Next CL-3870737 | Full support ✅ |
| 2.5 | Release-2.5 CL-3889387 | Full support ✅ |
| 3.0 | Release-3.0.0 CL-3901517 | Full support ✅ |
| 3.1 | Release-3.1 CL-3915963 | Full support ✅ |
| 3.1.1 | Release-3.1 CL-3917250 | Full support ✅ |
| 3.2 | Release-3.2 CL-3935073 | Full support ✅ |
| 3.3 | Release-3.3 CL-3942182 | Full support ✅ |
| 3.5.1 | Release-3.5 CL-4000805 | Full support ✅ |
| 3.5.2 | Release-3.5 CL-4008490 | Full support ✅ |
| 3.6 | Release-3.6 CL-4019403 | Full support ✅ |
| 4.0 | Release-4.0 CL-4039451 | Full support ✅ |
| 4.1 | Release-4.1 CL-4053532 | Full support ✅ |
| 4.2 | Release-4.2 CL-4072250 | Full support ✅ |
| 4.4.0 | Release-4.4 CL-4117433 | Full support ✅ |
| 4.4.1 | Release-4.4 CL-4127312 | Full support ✅ |
| 4.4.2 | Release-4.4.x CL-4132537 | Full support ✅ |
| 4.5 | Release-4.5 CL-4159770 | Full support ✅ |
| 4.5 | Release-4.5 CL-4166199 | Full support ✅ |
| 5.0 | Release-5.0 CL-4204761 | Full support ✅ |
| 5.0 | Release-5.0 CL-4214610 | Full support ✅ |
| 5.10 | Release-5.10 CL-4225813 | Full support ✅ |
| 5.10 | Release-5.10 CL-4240749 | Full support ✅ |
| 5.21 | Release-5.21 CL-4288479 | Full support ✅ |
| 5.30 | Release-5.30 CL-4305896 | Full support ✅ |
| 5.40 | Release-5.40 CL-4352937 | Full support ✅ |
| 5.41 | Release-5.41 CL-4363240 | Full support ✅ |
| 6.00 | Release-6.00 CL-4395664 | Full support ✅ |
| 6.00 | Release-6.00 CL-4402180 | Full support ✅ |
| 6.01 | Release-6.01 CL-4417689 | Full support ✅ |
| 6.01 | Release-6.01 CL-4424678 | Full support ✅ |
| 6.02 | Release-6.02 CL-4442095 | Full support ✅ |
| 6.02 | Release-6.02 CL-4461277 | Full support ✅ |
| 6.10 | Release-6.10 CL-4464155 | Full support ✅ |
| 6.10 | Release-6.10 CL-4476098 | Full support ✅ |
| 6.10 | Release-6.10 CL-4480234 | Full support ✅ |
| 6.20 | Release-6.20 CL-4497486 | Full support ✅ |
| 6.21 | Release-6.21 CL-4526925 | Full support ✅ |
| 6.22 | Release-6.22 CL-4543176 | Full support ✅ |
| 6.30 | Release-6.30 CL-4573096 | Full support ✅ |
| 6.31 | Release-6.31 CL-4573279 | Full support ✅ |
| 7.00 | Release-7.00 CL-4629139 | Full support ✅ |
| 7.10 | Release-7.10 CL-4667333 | Full support ✅ |
| 7.20 | Release-7.20 CL-4727874 | Full support ✅ |
| 7.30 | Release-7.30 CL-4834550 | Full support ✅ |
| 7.40 | Release-7.40 CL-5046157 | Full support ✅ |
| 8.00 | Release-8.00 CL-5203069 | Full support ✅ |
| 8.20 | Release-8.20 CL-5625478 | Full support ✅ |
| 8.30 | Release-8.30 CL-5793395 | Full support ✅ |
| 8.40 | Release-8.40 CL-6005771 | Full support ✅ |
| 8.50 | Release-8.50 CL-6058028 | Full support ✅ |
| 8.51 | Release-8.51 CL-6165369 | Full support ✅ |
| 9.00 | Release-9.00 CL-6337466 | Full support ✅ |
| 9.01 | Release-9.01 CL-6428087 | Full support ✅ |
| 9.10 | Release-9.10 CL-6573057 | Full support ✅ |
| 9.10 | Release-9.10 CL-6639283 | Full support ✅ |
| 9.20 | Release-9.20 CL-6822798 | Full support ✅ |
| 9.21 | Release-9.21 CL-6922310 | Full support ✅ |
| 9.30 | Release-9.30 CL-7095426 | Full support ✅ |
| 9.40 | Release-9.40 CL-7315705 | Full support ✅ |
| 9.41 | Release-9.41 CL-7609292 | Full support ✅ |
| 10.00 | Release-10.00 CL-7658179 | Full support ✅ |
| 10.00 | Release-10.00 CL-7704164 | Full support ✅ |
| 10.10 | Release-10.10 CL-7955722 | Full support ✅ |
| 10.20 | Release-10.20 CL-8456527 | Full support ✅ |
| 10.30 | Release-10.30 CL-8569414 | Full support ✅ |
| 10.31 | Release-10.31 CL-8723043 | Full support ✅ |
| 10.40 | Release-10.40 CL-9380822 | Full support ✅ |
| 11.00 | Release-11.00 CL-9562734 | Full support ✅ |
| 11.00 | Release-11.00 CL-9603448 | Full support ✅ |
| 11.01 | Release-11.01 CL-9728272 | Full support ✅ |
| 11.10 | Release-11.10 CL-9901083 | Full support ✅ |
| 11.11 | Release-11.11 CL-10082788 | Full support ✅ |
| 11.20 | Release-11.20 CL-10297577 | Full support ✅ |
| 11.21 | Release-11.21 CL-10481509 | Full support ✅ |
| 11.30 | Release-11.30 CL-10708866 | Full support ✅ |
| 11.31 | Release-11.31 CL-10800459 | Full support ✅ |
| 11.40 | Release-11.40 CL-11039906 | Full support ✅ |
| 11.50 | Release-11.50 CL-11265652 | Full support ✅ |
| 12.00 | Release-12.00 CL-11556442 | Full support ✅ |
| 12.10 | Release-12.10 CL-11883027 | Full support ✅ |
| 12.21 | Release-12.21 CL-12353830 | Full support ✅ |
| 12.30 | Release-12.30 CL-12493283 | Full support ✅ |
| 12.30 | Release-12.30 CL-12624643 | Full support ✅ |
| 12.40 | Release-12.40 CL-12837456 | Full support ✅ |
| 12.41 | Release-12.41 CL-12905909 | Full support ✅ |
| 12.50 | Release-12.50 CL-13137020 | In development 🚧 |

</details>

- **Full support** means that a version is actively supported. We prioritize fixes and missing functionality for fully supported versions before adding support for other versions.
- **In development** means work on the version has started, but it is not fully working yet.
- **Unsupported** means the build may start and have some gameplay features, but it may be unfinished, untested, or have game-breaking bugs.
- When work begins on a new Fortnite version, we aim to make it fully functional before moving on to another version.

## Contents

- [Building](#building)
- [Contributing](#contributing)
- [Credits](#credits)
- [License](#license)

## Building

### Requirements
- Windows 10 or Windows 11
- Visual Studio 2022 or 2026
- Desktop development with C++ workload
- MSVC v143 C++ x64/x86 build tools
- Windows 10 SDK

### Build steps
1. Clone the repository:

   ```
   git clone --recursive https://github.com/xXJoshyDevXx/FORGE-GameServer

   cd FORGE-GameServer
   ```

2. Open [`Core.sln`](Core.sln) in Visual Studio
3. Select **Release** and **x64** in the solution toolbar.
4. Build it

The build writes three DLLs to `x64\Release`: `Core.dll` (the server), `CoreClient.dll` (the client) and `CoreRedirect.dll` (points the game's HTTP traffic at the configured backend).

### FORGE launcher native package

After a successful native build, release CI creates `FORGE-Native.zip` with `ForgeServer.dll`, `ForgeClient.dll`, `ForgeRedirect.dll` and a generated `forge-native.json` SHA-256 manifest. Extract the package to a separate folder and use the existing FORGE local native DLL folder setting. The launcher verifies the manifest and DLL architecture before staging the package. The original build outputs remain unchanged.

For a local package, run `node scripts/package-forge-native.mjs x64/Release forge-native-package` with Node.js 22 or later. Use a new output directory each time.

The upstream sync through `a89ab3c` does not introduce any required server configuration file or changes to the existing server command-line options. Keep your current FORGE backend, settings and credentials; do not copy upstream deployment settings. The upstream playlist routing additions are generated by the server internally. Windows compilation and gameplay compatibility must still be verified for FORGE.

## Contributing

Contributions are welcome, whether it is code or an issue report.

### Issue reports

Include all of the following in a report if possible:

1. Fortnite version and CL
2. Playlist
3. Number of players
4. Reproduction steps
5. Screenshots
6. Server log
7. FORGE GameServer commit
8. Anything else that may help

**Issues that are overly broad, contain only a crash log without context, or provide too little information to accurately show or reproduce the problem may be closed until the required details are supplied.**

### Code

Before submitting code:

1. Keep unrelated fixes in separate pull requests
2. Keep your code clean and readable. You may create helper functions if needed for better readability.
3. Test your code and include the versions you tested it on.
4. Necessary or helpful logging is encouraged however remove excessive or temporary logging from the final change.
5. Avoid broad version gates unless the compatibility boundary is understood and supported by testing or other evidence.

**Pull requests may be declined when they are inaccurate, untested, overly broad, unrelated to the reported issue, or harmful to other supported versions.**

## Support the upstream Core project

Core is an open-source ecosystem consisting of multiple interconnected projects.

If you find Core useful or appreciate the work that goes into its development, consider supporting the project through GitHub Sponsors.

Your contributions help support the continued development and maintenance of the entire Core ecosystem, including:

- Core gameserver development.
- Backend infrastructure and services.
- Core Launcher development.
- Server assets and related infrastructure.
- Bug fixes, improvements and future development.

All contributions are voluntary. Sponsorship does not provide exclusive functionality, paid features or additional access.

**Support Core:** https://github.com/sponsors/PongooDev

Thank you for supporting Core! ❤️

## Credits

- **PongooDev** — project creator and primary maintainer
- [Core contributors](https://github.com/PongooDev/CoreV2/graphs/contributors)

For more help, join the [Core Discord](https://discord.gg/auzEaKs7AS).

## License

FORGE GameServer is derived from CoreV2 and licensed under the [GNU General Public License v3.0](LICENSE).

---
If you use Core in another project, please credit the Core project.
