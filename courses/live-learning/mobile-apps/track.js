/* Mobile Apps track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. */
var TMA_STARTER = { code: [
  '// app/index.tsx · ShelfLife (fictional) · a pantry tracker',
  '// Create the app:  npx create-expo-app@latest shelf-life',
  "import { useState } from 'react';",
  "import { FlatList, Pressable, Text, TextInput, View } from 'react-native';",
  '',
  'type Food = { id: string; name: string; expires: string };  // "2026-12-31"',
  '',
  'export default function Pantry() {',
  '  const [foods, setFoods] = useState<Food[]>([]);',
  "  const [name, setName] = useState('');",
  '',
  '  const add = () => {',
  '    // TODO: add { id, name, expires } with a date 7 days from today',
  '  };',
  '',
  '  return (',
  '    <View style={{ flex: 1, padding: 16 }}>',
  '      <TextInput value={name} onChangeText={setName} placeholder="Milk" />',
  '      <Pressable onPress={add}><Text>Add</Text></Pressable>',
  '      {/* TODO: FlatList sorted by expiry, keyExtractor by id */}',
  '      {/* TODO: save to AsyncStorage and load at start */}',
  '      {/* TODO: a reminder the day before expiry (expo-notifications) */}',
  '    </View>',
  '  );',
  '}'
].join('\n') };
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Components and layout',
      rows: [
        ['View · Text · Pressable · Image', 'Box, text (all text goes here), tap target, picture'],
        ['FlatList', 'Virtualized list; use for anything long'],
        ['flex: 1', 'Take the remaining space'],
        ['flexDirection', '"column" by default in React Native; "row" to line up'],
        ['justifyContent · alignItems', 'Main-axis spacing · cross-axis alignment'],
        ['SafeAreaView / insets', 'Keep content clear of notch and home indicator']
      ]
    },
    {
      h: 'State and data',
      rows: [
        ['useState', 'Component memory; setting it re-renders'],
        ['setX(x =&gt; x + 1)', 'Functional update; uses the latest value'],
        ['useMemo · memo', 'Cache a value · skip re-rendering a component'],
        ['loading | ok | error', 'Model every data screen as one union type'],
        ['AsyncStorage', 'Simple on-device storage; not for secrets'],
        ['SecureStore', 'Tokens and secrets (Keychain / Keystore)']
      ]
    },
    {
      h: 'Navigation (Expo Router)',
      rows: [
        ['app/cart.tsx', 'File = screen = route /cart'],
        ['app/product/[id].tsx', 'Dynamic route; id arrives as a string'],
        ['&lt;Link href="/cart"&gt;', 'Push a screen'],
        ['router.back()', 'Pop the top screen'],
        ['router.replace(path)', 'Swap; the old screen leaves the history'],
        ['scheme://path', 'Deep link into a screen']
      ]
    },
    {
      h: 'Device and platform',
      rows: [
        ['Platform.OS', '"ios" or "android"'],
        ['request…PermissionsAsync()', 'Ask in context; handle denied and canAskAgain'],
        ['Purpose string', 'Why you need it; required on iOS'],
        ['Push token', 'Address of one install; delete on DeviceNotRegistered'],
        ['APNs · FCM', 'Apple\'s and Google\'s push delivery services'],
        ['16.7 ms · 8.3 ms', 'Frame budget at 60 Hz · 120 Hz']
      ]
    },
    {
      h: 'Flutter in one table',
      rows: [
        ['Widget', 'Immutable description of UI'],
        ['StatefulWidget + State', 'Configuration + data that survives rebuilds'],
        ['setState(() =&gt; …)', 'Change state and rebuild'],
        ['const Widget()', 'Built once; skipped on rebuild'],
        ['Hot reload', 'New code, same state']
      ]
    },
    {
      h: 'Release and operations',
      rows: [
        ['version · build number', 'What users see · must increase each upload'],
        ['eas build · eas submit', 'Cloud builds · upload to TestFlight / Play'],
        ['Phased release (iOS)', '1, 2, 5, 10, 20, 50, 100% over 7 days'],
        ['Staged rollout (Play)', 'Your own %; halt any time'],
        ['eas update', 'Over-the-air JS fix for the same runtime version'],
        ['Crash-free rate', '1 − crashes ÷ sessions; set a gate such as 99.5%']
      ]
    }
  ],
  project: {
    title: 'ShelfLife: a Pantry Tracker That Works Offline',
    intro: 'Build a small Expo app that lists the food in your kitchen, sorted by expiry date, keeps working without signal, and reminds you the day before something expires. It uses every core skill of the track: layout, state, lists, storage, permissions, notifications and a release build.',
    steps: [
      '<b>Create the app.</b> Run <code>npx create-expo-app@latest shelf-life</code> and paste the starter into <code>app/index.tsx</code>. Open it on your phone with Expo Go or a development build.',
      '<b>Add items.</b> Finish <code>add()</code>: create an id, take the name from the input, set expiry to 7 days from today (ISO date), and clear the input.',
      '<b>List them.</b> Show a FlatList sorted by expiry (earliest first) with <code>keyExtractor</code> by id. Colour rows that expire within 2 days.',
      '<b>Remember them.</b> Save the list to AsyncStorage whenever it changes and load it at start, with a loading state.',
      '<b>Edit screen.</b> Add <code>app/food/[id].tsx</code> to change the name and date; push it from a row and go back on Save.',
      '<b>Remind.</b> Ask for notification permission when the user adds their first item, then schedule a local notification at 09:00 the day before expiry.',
      '<b>Japanese.</b> Add an i18n table with English and Japanese, and format dates with <code>Intl.DateTimeFormat</code> for the phone locale.',
      '<b>Release build.</b> Make a preview build with <code>eas build --profile preview</code> and install it on a real phone.'
    ],
    starter: TMA_STARTER.code,
    lang: 'typescript',
    done: [
      'Items can be added, edited and removed, and the list is sorted by expiry',
      'After closing and reopening the app in airplane mode, the list is still there',
      'The notification permission is asked only after the first item is added, and the app works if it is denied',
      'A reminder arrives the day before an item expires (test with a date of tomorrow and a short delay)',
      'With the phone language set to Japanese, labels and dates appear in Japanese',
      'The FlatList stays smooth with 500 test items in a release build'
    ],
    stretch: [
      'Scan a barcode with expo-camera to fill in the name',
      'Build the same list screen in Flutter and compare the code and feel',
      'Sync the list between two phones through a small backend, with offline edits merged on reconnect',
      'Set up an EAS Update channel and ship a text change over the air'
    ]
  }
};
