# NostrTR - Nostr Protocol Social Media App

A production-ready, Twitter-like social media application built on the **Nostr protocol** using React Native and Expo. Features multi-language support (Turkish default), secure key management, clean architecture, and comprehensive social features.

## 🚀 Features

- **Authentication**
  - Login with nsec private key (bech32 format)
  - Generate new Nostr keypair for registration
  - Secure local key storage (expo-secure-store)
  - Onboarding flow with profile setup

- **Main Feed**
  - Timeline from followed users
  - Infinite scroll with pagination
  - Pull to refresh
  - Real-time updates

- **Post Creation**
  - Short text notes (kind 1)
  - Long-form articles (kind 30023)
  - Image upload to Amazon S3
  - Content type selection

- **User Profiles**
  - Profile metadata display
  - Followers/following counts
  - User post history
  - Edit own profile
  - Follow/unfollow other users

- **Settings**
  - Profile editing
  - Language selection (Turkish/English)
  - Relay management
  - Private key export
  - Light/dark/auto theme

- **Nostr Integration**
  - Full NIPs implementation
  - Multi-relay connection management
  - Event publishing and fetching
  - Contact list synchronization
  - Reactions and reposts

## 📋 Prerequisites

- **Node.js** (v16 or later)
- **Yarn** package manager
- **Expo CLI** (`npm install -g expo-cli`)
- **iOS Simulator** (Mac only) or **Android Studio** with emulator
- **AWS S3 Bucket** (for image uploads)

## 🛠️ Installation

### 1. Clone or navigate to the project directory

```bash
cd /home/delirehberi/www/nostrTR
```

### 2. Install dependencies

```bash
yarn install
```

### 3. Add babel-plugin-module-resolver

The project uses path aliases. Install the babel plugin:

```bash
yarn add -D babel-plugin-module-resolver
```

### 4. Configure Environment Variables

Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and add your AWS S3 credentials:

```env
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name
```

### 5. Configure AWS S3 (Required for Image Uploads)

#### Create an S3 Bucket

1. Go to [AWS S3 Console](https://s3.console.aws.amazon.com/)
2. Create a new bucket
3. Enable public access for uploaded images

#### Configure CORS

Add this CORS configuration to your S3 bucket:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": ["ETag"]
  }
]
```

#### Create IAM User

1. Go to IAM Console
2. Create a new user with programmatic access
3. Attach policy: `AmazonS3FullAccess` (or create a custom policy with S3 write permissions)
4. Save the access key ID and secret access key
5. Add them to your `.env` file

## 🎯 Running the App

### Development Preview (All Platforms)

```bash
yarn start
```

Then:
- Press `w` for web browser
- Press `i` for iOS simulator (Mac only)
- Press `a` for Android emulator
- Scan QR code with Expo Go app on your phone

### Specific Platforms

#### iOS (Mac only)

```bash
yarn ios
```

#### Android

```bash
yarn android
```

#### Web (Development Preview)

```bash
yarn web
```

## 🌐 Nostr Relay Configuration

### Default Relays

The app comes with these default relays:
- `wss://relay.primal.net`
- `wss://relay.damus.io`
- `wss://relay.emre.xyz`

### Adding Custom Relays

You can add/remove relays in the app's Settings screen or by modifying:

```typescript
// src/core/nostr/RelayManager.ts
export const DEFAULT_RELAYS = [
  'wss://relay.primal.net',
  'wss://relay.damus.io',
  'wss://relay.emre.xyz',
  // Add your custom relays here
];
```

## 🌍 Internationalization

### Supported Languages

- **Turkish (tr)** - Default
- **English (en)**

### Adding New Languages

1. Create a new JSON file in `src/i18n/locales/` (e.g., `de.json`)
2. Copy the structure from `tr.json` or `en.json`
3. Translate all keys
4. Import in `src/i18n/index.ts`:

```typescript
import de from './locales/de.json';

const resources = {
  tr: { translation: tr },
  en: { translation: en },
  de: { translation: de },
};
```

5. Add to language settings in the app

## 📁 Project Structure

```
nostrTR/
├── src/
│   ├── core/                 # Core business logic
│   │   ├── nostr/           # Nostr protocol implementation
│   │   │   ├── KeyManager.ts
│   │   │   ├── RelayManager.ts
│   │   │   ├── EventPublisher.ts
│   │   │   └── EventFetcher.ts
│   │   ├── storage/         # Secure storage
│   │   │   └── SecureStorage.ts
│   │   └── s3/              # AWS S3 integration
│   │       └── S3Service.ts
│   ├── features/            # Feature modules
│   │   ├── auth/           # Authentication
│   │   ├── feed/           # Main feed
│   │   ├── post/           # Post creation
│   │   ├── profile/        # User profiles
│   │   └── settings/       # App settings
│   ├── navigation/         # Navigation config
│   ├── theme/              # Theming system
│   ├── i18n/               # Internationalization
│   ├── components/         # Shared components
│   ├── hooks/              # Custom hooks
│   ├── utils/              # Utility functions
│   └── types/              # TypeScript types
├── App.tsx                 # App entry point
├── package.json           # Dependencies
└── README.md             # This file
```

## 🔑 Key Management

### Generating a New Account

1. Open the app
2. Tap "Register"
3. Tap "Generate New Key"
4. **IMPORTANT**: Copy and save your nsec private key
5. Complete your profile during onboarding

### Logging In

1. Open the app
2. Enter your nsec private key
3. Tap "Login"

### Exporting Your Key

1. Go to Settings
2. Tap "Export Key"
3. View and copy your nsec private key
4. Store it securely (password manager recommended)

> ⚠️ **WARNING**: Never share your private key (nsec). Anyone with access to your nsec can control your Nostr identity!

## 🎨 Theming

The app supports three theme modes:
- **Light Mode**
- **Dark Mode**
- **Auto** (follows system preference)

Change theme in Settings → Appearance → Theme

## 🧪 Development

### Type Checking

```bash
npx tsc --noEmit
```

### Linting

```bash
yarn lint
```

## 📦 Building for Production

### iOS

```bash
expo build:ios
```

### Android

```bash
expo build:android
```

## 🐛 Troubleshooting

### Module Resolution Errors

If you encounter path alias errors, ensure:
1. `babel-plugin-module-resolver` is installed
2. `babel.config.js` has the correct alias configuration
3. `tsconfig.json` has matching path mappings
4. Clear Metro cache: `expo start -c`

### S3 Upload Fails

1. Verify AWS credentials in `.env`
2. Check S3 bucket permissions
3. Ensure CORS is configured
4. Check bucket region matches `.env`

### Relay Connection Issues

1. Check internet connection
2. Verify relay URLs are reachable
3. Try different relays
4. Check firewall/proxy settings

### Web Preview Not Working

Make sure you have installed:
```bash
yarn add react-dom react-native-web
```

## 📚 Learn More

### Nostr Protocol
- [Nostr Protocol Specification](https://github.com/nostr-protocol/nostr)
- [Nostr NIPs (Nostr Implementation Possibilities)](https://github.com/nostr-protocol/nips)

### React Native & Expo
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)

### Libraries Used
- [nostr-tools](https://github.com/nbd-wtf/nostr-tools) - Nostr protocol library
- [Zustand](https://github.com/pmndrs/zustand) - State management
- [React Native Paper](https://reactnativepaper.com/) - UI components
- [i18next](https://www.i18next.com/) - Internationalization

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 💡 Support

For issues or questions:
1. Check existing GitHub issues
2. Create a new issue with detailed description
3. Join Nostr community for protocol-related questions

---

**Made with ❤️ for the Nostr community**
