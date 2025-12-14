# NoteFlow AI - Build and Distribution Guide

Complete guide for building and distributing NoteFlow AI on Linux and Windows.

## Prerequisites

### General Requirements
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **Git**: For version control

### Platform-Specific Requirements

#### For Linux Builds
- Install development tools:
  ```bash
  # Ubuntu/Debian
  sudo apt-get update
  sudo apt-get install -y build-essential

  # Fedora
  sudo dnf install @development-tools
  ```

#### For Windows Builds
- **On Linux (cross-compile)**: Install Wine
  ```bash
  sudo dpkg --add-architecture i386
  sudo apt-get update
  sudo apt-get install wine64 wine32
  ```
- **On Windows**: Visual Studio Build Tools or VS Code with C++ tools

## Initial Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd noteflow-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Prepare icons**
   - Create `resources/icons/icon.png` (512x512 or higher)
   - Create `resources/icons/icon.ico` (multi-resolution)
   - See `resources/icons/README.md` for details

## Development

### Run in Development Mode

```bash
npm run dev
```

This will:
- Start the Webpack dev server for the renderer (port 3000)
- Watch and compile the main process
- Hot-reload the application

### Development Scripts

- `npm run dev:main` - Watch and compile main process only
- `npm run dev:renderer` - Start renderer dev server only
- `npm start` - Start Electron with compiled code

## Building

### Build for Production

1. **Compile the application**
   ```bash
   npm run build
   ```

   This compiles both main and renderer processes to the `dist/` directory.

2. **Verify the build**
   ```bash
   npm start
   ```

   Test the production build before packaging.

### Package for Distribution

#### Linux (.deb and AppImage)

```bash
npm run package:linux
```

**Output:**
- `dist-packages/NoteFlowAI_1.0.0_amd64.deb` - Debian package
- `dist-packages/NoteFlow AI-1.0.0.AppImage` - Portable AppImage

**Installation:**
```bash
# .deb
sudo dpkg -i dist-packages/NoteFlowAI_1.0.0_amd64.deb

# AppImage
chmod +x dist-packages/NoteFlow\ AI-1.0.0.AppImage
./dist-packages/NoteFlow\ AI-1.0.0.AppImage
```

#### Windows (.exe installer and portable)

```bash
npm run package:win
```

**Output:**
- `dist-packages/NoteFlow AI Setup 1.0.0.exe` - NSIS installer
- `dist-packages/NoteFlowAI-1.0.0-portable.exe` - Portable executable

**Installation:**
- Run the installer for system-wide installation
- Or use portable .exe to run without installation

#### Build All Platforms

```bash
npm run package
```

Builds for all configured platforms (requires dependencies for each).

## Build Configuration

### electron-builder.json

Located at `config/electron-builder.json`:

- **appId**: Application identifier
- **productName**: Display name
- **files**: What files to include in the package
- **directories**: Output and resource directories
- **linux**: Linux-specific settings (targets, icon, desktop entry)
- **win**: Windows-specific settings (targets, icon, publisher)
- **nsis**: Windows installer configuration

### Customization

**Change version:**
Edit `package.json`:
```json
{
  "version": "1.0.0"
}
```

**Change app name:**
Edit `config/electron-builder.json`:
```json
{
  "productName": "Your App Name"
}
```

**Add more targets:**
Edit `config/electron-builder.json`:
```json
{
  "linux": {
    "target": ["deb", "AppImage", "rpm", "snap"]
  }
}
```

## Distribution Checklist

Before distributing your builds:

- [ ] Update version in `package.json`
- [ ] Add/update CHANGELOG.md
- [ ] Create proper application icons
- [ ] Test on target platforms
- [ ] Build for all platforms
- [ ] Create release notes
- [ ] Upload to distribution platform

## Testing Builds

### Linux
```bash
# Install the .deb
sudo dpkg -i dist-packages/*.deb

# Run the app
noteflow-ai

# Uninstall
sudo apt remove noteflow-ai
```

### Windows
1. Run the installer
2. Test installation in different directories
3. Test shortcuts (desktop and start menu)
4. Test portable version
5. Test uninstaller

## Troubleshooting

### Build Fails

**Missing dependencies:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Icon errors:**
- Ensure icons exist in `resources/icons/`
- Check icon formats and sizes
- Use ImageMagick to convert/resize

**Permission errors (Linux):**
```bash
sudo chmod +x dist-packages/*.AppImage
```

### Runtime Issues

**App won't start:**
- Check console for errors: Run from terminal
- Verify all dependencies are installed
- Check file permissions

**API keys not persisting:**
- Check electron-store encryption
- Verify userData directory permissions

## Performance Optimization

### Reduce Bundle Size

1. **Analyze bundle:**
   ```bash
   npx webpack-bundle-analyzer dist/renderer/main.js
   ```

2. **Tree shaking:**
   - Import only what you need
   - Use ES6 modules

3. **Minimize dependencies:**
   - Review `package.json` for unused packages
   - Use lightweight alternatives

### Improve Build Speed

1. **Cache node_modules:**
   ```bash
   npm ci  # Use in CI/CD instead of npm install
   ```

2. **Parallel builds:**
   Already configured in webpack configs

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Build and Release

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest]

    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Package (Linux)
        if: matrix.os == 'ubuntu-latest'
        run: npm run package:linux

      - name: Package (Windows)
        if: matrix.os == 'windows-latest'
        run: npm run package:win

      - name: Upload artifacts
        uses: actions/upload-artifact@v2
        with:
          name: ${{ matrix.os }}-build
          path: dist-packages/*
```

## Release Process

1. **Update version**
   ```bash
   npm version patch  # or minor, major
   ```

2. **Build all platforms**
   ```bash
   npm run build
   npm run package
   ```

3. **Create release**
   - Tag the version in git
   - Create GitHub release
   - Upload build artifacts
   - Add release notes

4. **Publish**
   - Upload to website/distribution platform
   - Update download links
   - Announce release

## Security

### Code Signing

**Windows:**
- Obtain a code signing certificate
- Configure in `electron-builder.json`:
  ```json
  {
    "win": {
      "certificateFile": "path/to/cert.pfx",
      "certificatePassword": "password"
    }
  }
  ```

**macOS:**
- Requires Apple Developer account
- Use `--mac` target with signing identity

### Hardening

- Keep dependencies updated
- Run security audits: `npm audit`
- Use Content Security Policy
- Disable nodeIntegration (already done)
- Use contextIsolation (already done)

## Support

For build issues:
1. Check this guide
2. Review electron-builder docs: https://www.electron.build/
3. Check Electron docs: https://www.electronjs.org/

## Additional Resources

- **Electron Builder**: https://www.electron.build/
- **Electron Documentation**: https://www.electronjs.org/docs
- **Webpack**: https://webpack.js.org/
- **TypeScript**: https://www.typescriptlang.org/
