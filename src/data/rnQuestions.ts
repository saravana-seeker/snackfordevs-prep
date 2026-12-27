import {Flashcard} from './types';

export const RN_QUESTIONS: Flashcard[] = [
  {
    id: 'rn-1',
    category: 'rn',
    difficulty: 'SDE-2',
    topic: 'New Architecture',
    question:
      'How does React Native’s New Architecture (JSI, Fabric, TurboModules) improve over the old Bridge?',
    quickPitch:
      'The old Bridge serialized every JS-to-Native call to JSON asynchronously over a batched message queue, creating bottlenecks for gestures and large lists. The New Architecture uses JSI (JavaScript Interface) in C++ so JS holds direct references to native C++ HostObjects for synchronous, zero-serialization calls.',
    keyPoints: [
      'JSI: C++ layer enabling direct synchronous calls and shared memory without JSON serialization.',
      'Fabric: New concurrent rendering system unifying shadow-tree layout in C++ across platforms.',
      'TurboModules: Lazily loaded native modules with type-safe Codegen specs generated from TypeScript.',
    ],
    followUpTrap:
      'With JSI, are all native calls now synchronous? No—synchronous JSI is used selectively (e.g., layout measurement, MMKV), while heavy I/O or network work still runs asynchronously off the JS thread.',
  },
  {
    id: 'rn-2',
    category: 'rn',
    difficulty: 'SDE-2',
    topic: 'Threading Model',
    question:
      'Explain the JS thread, UI (Main) thread, and Shadow/Background threads in React Native.',
    quickPitch:
      'The JS thread executes your React bundle, business logic, and state updates, while the Android/iOS UI thread handles native view rendering and touch events at 60–120 FPS. Heavy JS work blocks the JS thread (stalling button handlers and state), whereas heavy native view hierarchies block the UI thread.',
    keyPoints: [
      'JS thread: runs Hermes, React reconciliation, and event callbacks.',
      'UI/Main thread: draws native views, runs native animations, and dispatches touch events.',
      'To keep animations at 60–120 FPS even when JS is busy, offload animations to the UI thread via Reanimated worklets.',
    ],
    followUpTrap:
      'If your JS thread freezes at 100% CPU for 2 seconds, does a Reanimated `useAnimatedStyle` gesture still move smoothly? Yes—because Reanimated worklets execute directly on the UI thread runtime.',
  },
  {
    id: 'rn-3',
    category: 'rn',
    difficulty: 'Core',
    topic: 'Hermes Engine',
    question:
      'Why does React Native use Hermes by default, and what does it optimize on Android?',
    quickPitch:
      'Hermes is an ahead-of-time (AOT) JavaScript engine built specifically for React Native mobile constraints. Instead of parsing and JIT-compiling JS on app launch, Hermes pre-compiles JS into compact bytecode (`.hbc`) at build time, drastically improving cold start time and memory usage.',
    keyPoints: [
      'AOT bytecode compilation eliminates runtime JS parsing during app startup.',
      'Smaller APK/AAB footprint and lower RAM usage than JSC on mid-range Android devices.',
      'Uses a generational garbage collector tuned for mobile responsiveness, with no JIT.',
    ],
    followUpTrap:
      'Does Hermes include a JIT compiler for hot loops like V8? No—Hermes intentionally omits JIT to save binary size and memory, relying on AOT bytecode and an optimized interpreter.',
  },
  {
    id: 'rn-4',
    category: 'rn',
    difficulty: 'SDE-2',
    topic: 'FlatList vs FlashList',
    question:
      'How do you optimize a sluggish `FlatList`, and why is `FlashList` faster?',
    quickPitch:
      '`FlatList` unmounts and recreates native views as items scroll out of the render window, which causes blank spaces and frame drops on fast scrolls. `FlashList` recycles existing native view containers (like Android `RecyclerView`) and swaps only their props, reducing memory churn and JS-to-native allocations.',
    keyPoints: [
      'For `FlatList`: provide `keyExtractor`, memoize `renderItem` row components, and set `getItemLayout` for fixed heights.',
      'Tune `windowSize`, `maxToRenderPerBatch`, and `removeClippedSubviews` carefully for Android.',
      'In `FlashList`: supply `estimatedItemSize` and `getItemType` for heterogeneous rows—never put `key` inside `renderItem` root.',
    ],
    followUpTrap:
      'Why must you avoid using `useState` without resetting it inside a `FlashList` item component? Because `FlashList` recycles the component instance for a different data item, so stale local state will leak into another row.',
  },
  {
    id: 'rn-5',
    category: 'rn',
    difficulty: 'Core',
    topic: 'MMKV vs AsyncStorage',
    question:
      'Why is `react-native-mmkv` dramatically faster than `AsyncStorage`?',
    codeSnippet: `import {createMMKV} from 'react-native-mmkv';
const storage = createMMKV({id: 'app-store'});
storage.set('streak', 5);`,
    quickPitch:
      '`AsyncStorage` serializes values to JSON and sends them asynchronously across the Bridge to SQLite or file storage on every read/write. `MMKV` is a C++ memory-mapped key-value store bound directly via JSI, enabling synchronous reads and writes in microseconds.',
    keyPoints: [
      'Memory-mapped (`mmap`) file I/O avoids repeated syscalls and survives app crashes cleanly.',
      'Synchronous API via JSI eliminates loading spinners for local preferences and cached auth tokens.',
      'Supports encryption out of the box and v4 uses `createMMKV()` with Nitro Modules.',
    ],
    followUpTrap:
      'Should you store a 50 MB offline dataset or complex relational queries in MMKV? No—MMKV loads its index into memory; large relational data belongs in SQLite (e.g., `op-sqlite` or WatermelonDB).',
  },
  {
    id: 'rn-6',
    category: 'rn',
    difficulty: 'SDE-2',
    topic: 'Reanimated Worklets',
    question:
      'What is a Reanimated worklet, and how does Reanimated v4 run animations on the UI thread?',
    codeSnippet: `const style = useAnimatedStyle(() => ({
  transform: [{rotateY: \`\${interpolate(progress.value, [0, 1], [0, 180])}deg\`}],
}));`,
    quickPitch:
      'A worklet is a small JS function marked with `"worklet";` (or auto-workletized by hooks like `useAnimatedStyle`) that the Babel plugin extracts and runs on a separate lightweight JS runtime on the UI thread. Shared values (`useSharedValue`) sync state between JS and UI threads without React re-renders.',
    keyPoints: [
      'The Babel plugin (`react-native-worklets/plugin`) must be listed LAST in `babel.config.js`.',
      'Updating `sharedValue.value` mutates native animation state directly without triggering a React render.',
      'Calling a JS-thread function (like navigation or `setState`) from a worklet requires `runOnJS` / `scheduleOnRN`.',
    ],
    followUpTrap:
      'Why does accessing a regular `React.useState` setter directly inside `useAnimatedStyle` crash the app? Because the worklet executes on the UI thread runtime where JS-thread closures and React state setters cannot run directly.',
  },
  {
    id: 'rn-7',
    category: 'rn',
    difficulty: 'SDE-2',
    topic: 'Native Modules & WebView',
    question:
      'How do Native Modules (Kotlin/Swift) and `WebView` communicate with React Native JS?',
    quickPitch:
      'Native Modules expose Kotlin or Swift classes to JS via TurboModule Codegen specs (or legacy `@ReactMethod`), returning Promises or emitting events for async results like biometrics or payments. For embedded `WebView`s, JS communicates via `postMessage` and `onMessage` JSON bridges.',
    keyPoints: [
      'TurboModules generate C++/Kotlin/ObjC interfaces from a TypeScript `TurboModuleRegistry` spec.',
      'Use Promises for one-shot async native calls and `DeviceEventEmitter` / event callbacks for streams.',
      'For `WebView`, always validate `event.nativeEvent.origin` and sanitize messages passed to `injectedJavaScript`.',
    ],
    followUpTrap:
      'If a Kotlin native method runs heavy crypto or file compression directly on the main thread when called from JS, what happens? It freezes the Android UI thread and can trigger an ANR (Application Not Responding) dialog—offload heavy work to a coroutine/background dispatcher.',
  },
  {
    id: 'rn-8',
    category: 'rn',
    difficulty: 'SDE-2',
    topic: 'Deep Linking & App Links',
    question:
      'What is the difference between custom URL scheme deep links and Android App Links?',
    quickPitch:
      'Custom schemes like `myapp://deck/js` are easy to configure in `AndroidManifest.xml`, but any app can claim the same scheme and they fail if the app is not installed. Android App Links use verified `https://` URLs backed by `assetlinks.json` on your domain so your app opens directly without a disambiguation dialog.',
    keyPoints: [
      'App Links require `android:autoVerify="true"` on the intent-filter and a hosted `/.well-known/assetlinks.json` containing your Play signing SHA-256.',
      'React Navigation maps URL paths to screens via the `linking` config on `NavigationContainer`.',
      'Always handle cold-start initial URLs (`Linking.getInitialURL()`) as well as warm-start `url` events.',
    ],
    followUpTrap:
      'Why do Android App Links often break in production even when they worked in local debug builds? Because `assetlinks.json` had the debug keystore SHA-256 instead of the Google Play App Signing certificate SHA-256.',
  },
  {
    id: 'rn-9',
    category: 'rn',
    difficulty: 'SDE-2',
    topic: 'Cold Start Optimization',
    question:
      'What causes slow Android cold starts in React Native, and how do you bring TTI down?',
    quickPitch:
      'Cold start time is dominated by OS process creation, native library loading, Hermes VM initialization, JS bundle evaluation, and initial screen mount. You optimize it by keeping `Application.onCreate` lean, enabling Hermes, lazy-loading heavy screens/modules, and using Android 12+ SplashScreen API.',
    keyPoints: [
      'Defer non-critical SDK initializations (analytics, crash reporting) until after first frame render.',
      'Use inline `require()` or React lazy patterns for heavy screens not needed on the initial route.',
      'Measure with Android Studio Macrobenchmark / `am start -W` (`TotalTime`) on release builds, never debug builds.',
    ],
    followUpTrap:
      'Why is measuring cold start on a debug APK misleading? Debug builds disable Hermes AOT optimization, include Metro dev-client overhead, and skip ProGuard/R8 shrinking.',
  },
  {
    id: 'rn-10',
    category: 'rn',
    difficulty: 'Core',
    topic: 'Play Store Release & AAB',
    question:
      'Why does Google Play require `.aab` instead of `.apk`, and how do R8/ProGuard and Play App Signing work?',
    quickPitch:
      'An Android App Bundle (`.aab`) is a publishing format containing compiled code and resources for all ABIs and densities, which Google Play uses to generate smaller, device-specific `.apk`s at install time. Enabling R8/ProGuard shrinks and obfuscates Java/Kotlin bytecode while producing `mapping.txt` and native debug symbols for Play Console crash symbolication.',
    keyPoints: [
      'Play App Signing separates your upload key (used in CI) from Google’s managed app signing key.',
      'Always upload `mapping.txt` and `native-debug-symbols.zip` (`debugSymbolLevel = FULL`) for readable stack traces.',
      'Keep rules in `proguard-rules.pro` prevent R8 from stripping JNI/reflection classes used by RN, Hermes, and MMKV.',
    ],
    followUpTrap:
      'If a release build crashes with `ClassNotFoundException` or `NoSuchMethodError` only after enabling `minifyEnabled true`, what happened? R8 stripped or renamed a class/method accessed via reflection or JNI—add a `-keep` rule in `proguard-rules.pro`.',
  },
];
