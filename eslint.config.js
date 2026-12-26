import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'

// Marks variables used as JSX tags as used, so no-unused-vars works without a full React plugin.
const jsxUses = {
  rules: {
    'uses-vars': {
      create(context) {
        const mark = (node) => {
          let name = node.name
          while (name.type === 'JSXMemberExpression') name = name.object
          if (name.type === 'JSXIdentifier') context.sourceCode.markVariableAsUsed(name.name, node)
        }
        return { JSXOpeningElement: mark }
      },
    },
  },
}

export default [
  { ignores: ['dist', 'coverage'] },
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks, local: jsxUses },
    rules: { ...reactHooks.configs.recommended.rules, 'local/uses-vars': 'error' },
  },
]
