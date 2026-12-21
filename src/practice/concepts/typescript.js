export const typescriptLessons = [
  {
    id: 'ts-basics',
    name: 'Basic Types',
    group: 'Core TypeScript',
    summary: 'Use primitive and structural types to document valid values.',
    code: `let name: string = "Alex";
let age: number = 25;
let active: boolean = true;
let tags: string[] = ["react", "typescript"];

function greet(name: string): string {
  return \`Hello, \${name}\`;
}`,
    questions: [
      ['How is TypeScript checking different from runtime checking?', 'TypeScript removes type annotations during compilation; it does not replace JavaScript runtime validation.'],
      ['When should you use unknown instead of any?', 'unknown requires narrowing before use, while any disables type checking.'],
    ],
  },
  {
    id: 'ts-unions',
    name: 'Union Types',
    group: 'Core TypeScript',
    summary: 'Represent values that can legally be one of several shapes.',
    code: `type Status = "idle" | "loading" | "success" | "error";

function getLabel(status: Status): string {
  if (status === "loading") return "Please wait";
  if (status === "error") return "Try again";
  return status;
}`,
    questions: [
      ['What is a discriminated union?', 'It is a union whose members share a literal discriminator property, such as type or kind, enabling safe narrowing.'],
      ['How does exhaustive checking work?', 'Use never in a final default branch or assert every union variant was handled.'],
    ],
  },
  {
    id: 'ts-interfaces',
    name: 'Interfaces',
    group: 'Object Types',
    summary: 'Describe object contracts and support declaration merging.',
    code: `interface User {
  id: number;
  name: string;
  email?: string;
}

function printUser(user: User): void {
  console.log(user.id, user.name);
}`,
    questions: [
      ['When use interface instead of type?', 'Both overlap heavily. Interfaces are convenient for object contracts and declaration merging; types support unions and computed compositions.'],
      ['Are optional properties required at runtime?', 'No. Optional properties may be omitted and should be handled with a fallback or undefined check.'],
    ],
  },
  {
    id: 'ts-generics',
    name: 'Generics',
    group: 'Advanced TypeScript',
    summary: 'Reuse a type-safe pattern while preserving the caller-specific type.',
    code: `function firstItem<T>(items: T[]): T | undefined {
  return items[0];
}

const result = firstItem([10, 20, 30]);`,
    questions: [
      ['Why use a generic instead of any?', 'A generic preserves the relationship between input and output types instead of disabling checking.'],
      ['What is a generic constraint?', 'It limits accepted type arguments, such as T extends { id: number }.'],
    ],
  },
  {
    id: 'ts-utility',
    name: 'Utility Types',
    group: 'Advanced TypeScript',
    summary: 'Transform existing types with built-in mapped types.',
    code: `interface User {
  id: number;
  name: string;
}

type UserDraft = Partial<User>;
type UserPreview = Pick<User, "id" | "name">;
type UserUpdate = Omit<User, "id">;`,
    questions: [
      ['What does Partial do?', 'It makes every property of a type optional.'],
      ['What is the difference between Pick and Omit?', 'Pick keeps selected keys; Omit removes selected keys.'],
    ],
  },
  {
    id: 'ts-narrowing',
    name: 'Type Narrowing',
    group: 'Core TypeScript',
    summary: 'Use control-flow checks to make a broad value type-safe.',
    code: `function formatValue(value: string | number) {
  if (typeof value === "string") {
    return value.trim();
  }
  return value.toFixed(2);
}`,
    questions: [
      ['What is narrowing?', 'It is the process by which TypeScript reduces a union to a more specific type in a branch.'],
      ['How can in be used for narrowing?', 'The in operator narrows an object union based on whether a property exists.'],
    ],
  },
  {
    id: 'ts-guards',
    name: 'Type Guards',
    group: 'Advanced TypeScript',
    summary: 'Encapsulate runtime checks with custom predicates.',
    code: `interface ApiError {
  message: string;
}

function isApiError(value: unknown): value is ApiError {
  return typeof value === "object"
    && value !== null
    && "message" in value;
}`,
    questions: [
      ['What does a predicate return type mean?', 'value is Type tells callers that a true result guarantees Type narrowing.'],
      ['Can an assertion signature replace validation?', 'No. Runtime checks or server boundaries still need validation; assertion signatures describe a check.'],
    ],
  },
  {
    id: 'ts-keyof',
    name: 'keyof and typeof',
    group: 'Advanced TypeScript',
    summary: 'Derive types from object keys and existing runtime values.',
    code: `const themes = {
  light: "#fff",
  dark: "#000",
} as const;

type ThemeName = keyof typeof themes;
type ThemeValue = (typeof themes)[ThemeName];`,
    questions: [
      ['What does keyof typeof produce?', 'It derives a union of keys from the type of an existing value.'],
      ['Why use as const here?', 'It preserves literal values and readonly properties instead of widening strings and objects.'],
    ],
  },
  {
    id: 'ts-react',
    name: 'React with TypeScript',
    group: 'React and TypeScript',
    summary: 'Type props, events, state, children, and component returns safely.',
    code: `type CounterProps = {
  initial?: number;
};

function Counter({ initial = 0 }: CounterProps) {
  const [count, setCount] = useState(initial);

  const increment = (event: React.MouseEvent<HTMLButtonElement>) => {
    setCount(value => value + 1);
  };

  return <button onClick={increment}>{count}</button>;
}`,
    questions: [
      ['How should React component props be typed?', 'Define an explicit props type or interface and destructure it in the component parameter.'],
      ['What should event handler types include?', 'Use the relevant React event generic, such as React.ChangeEvent<HTMLInputElement>.'],
    ],
  },
];
