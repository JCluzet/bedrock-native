import path from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Linter } from 'eslint';
import ts from 'typescript-eslint';
import { plugin } from './index.mjs';

const root = 'src/features/account/';
const subject = root + 'profile/components/';
const presenter = subject + 'presenters/Profile.tsx';
const orchestrator = subject + 'orchestrators/Profile.tsx';
const fixtures = {
  'accessible-controls': [
    'src/shared/components/ui/Row.tsx',
    "import { Pressable as Tap } from 'react-native'; const view=<Tap/>",
  ],
  'no-cross-feature-imports': [presenter, "import x from '@/src/features/orders/types'"],
  'no-feature-imports-from-app': [presenter, "import x from '@/app/add'"],
  'no-unclassified-component-role': [root + 'profile/View.tsx', 'export const View=()=>null'],
  'no-support-files-in-role-folders': [subject + 'presenters/data.ts', 'export const x=1'],
  'no-barrel-imports': [presenter, "import data from './index'"],
  'screen-imports-orchestrator-only': ['app/index.tsx', "import {useState} from 'react'"],
  'presenter-no-smart-hooks': [presenter, 'React.useEffect(()=>{},[])'],
  'presenter-no-smart-imports': [presenter, "import {useRouter} from 'expo-router'"],
  'presenter-no-side-effects': [presenter, 'Alert.alert("hello")'],
  'hook-no-jsx': [root + 'hooks/useThing.tsx', 'const x=<View/>'],
  'orchestrator-no-direct-fetch': [orchestrator, 'fetch(url)'],
  'no-raw-rn-primitives': [presenter, "import {Pressable as Tap} from 'react-native'"],
  'no-raw-tailwind-colors': [presenter, "const c=ok?'dark:bg-red-500':'bg-card'"],
  'no-stylesheet-create': [presenter, 'StyleSheet.create({})'],
  'no-inline-styles': [presenter, 'const x=<View style={{flex:1}}/>'],
  'max-component-props': [presenter, 'function Card({a,b,c,d,e,f,g}){return <View/>}'],
  'forms-must-use-zod': [orchestrator, 'useForm({})'],
  'no-feature-root-support-files': [root + 'helpers.ts', 'export const text=1'],
  'no-raw-color-literals': [presenter, 'const x=<Icon color="#fff"/>'],
  'no-unstable-keys': [presenter, 'const x=<Card key={index}/>'],
  'one-component-per-file': [
    presenter,
    'export function A(){return <A/>} export function B(){return <B/>}',
  ],
  'orchestrator-must-orchestrate': [orchestrator, 'export function A(){return <A/>}'],
  'presenter-no-formatting': [presenter, 'const title = new Date()'],
  'zustand-require-selector': [orchestrator, 'useAccountStore()'],
};
function verify(filename, code) {
  const linter = new Linter();
  return linter.verify(
    code,
    {
      files: ['**/*.{tsx,ts}'],
      languageOptions: { parser: ts.parser },
      plugins: { bedrock: plugin },
      rules: Object.fromEntries(
        Object.keys(plugin.rules).map((key) => ['bedrock/' + key, 'error'])
      ),
    },
    { filename: path.resolve(filename) }
  );
}
for (const name of Object.keys(plugin.rules)) {
  test(name, () => {
    const [file, code] = fixtures[name];
    const messages = verify(file, code);
    assert.ok(
      messages.some((issue) => issue.ruleId === 'bedrock/' + name),
      JSON.stringify(messages)
    );
  });
}
test('allows an accessible shared control, a pure view and a route', () => {
  assert.deepEqual(
    verify('src/shared/components/ui/Button.tsx', "import {Pressable} from 'react-native'"),
    []
  );
  assert.deepEqual(
    verify(
      presenter,
      'export function Card({name}){return <Text className="text-muted">{name}</Text>}'
    ),
    []
  );
  assert.deepEqual(
    verify(
      'app/index.tsx',
      "import {Home} from '@/src/features/home/feed/components/orchestrators/Home'"
    ),
    []
  );
});
