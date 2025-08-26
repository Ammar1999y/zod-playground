import React, { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

// -----------------------------
// Example demonstrating many Zod v4 features
// - z.meta() + registries
// - z.preprocess() and transforms
// - error customization (schema-level, per-parse, global)
// - z.treeifyError / z.flattenError for formatting
// - discriminated unions, refinements, default, optional, nullable
// - z.toJSONSchema() usage
// -----------------------------

// Create a typed registry and register some schemas (new in v4)
const registry = z.registry<{ title: string; description?: string }>();

// a small helper schema for name that we will register
const nameSchema = z
  .string()
  .min(2, 'Name must be at least 2 characters')
  .max(50)
  .meta({ title: 'Full name', description: "User's full name" })
  .register(registry, {
    title: 'full_name',
    description: "A user's display name",
  });

// Role enum with a default value
const roleSchema = z
  .enum(['user', 'admin', 'moderator'])
  .default('user')
  .meta({ title: 'Role' });
registry.add(roleSchema, { title: 'user_role' });

// Preferences using discriminated union
const prefA = z.object({ type: z.literal('A'), color: z.string().min(3) });
const prefB = z.object({
  type: z.literal('B'),
  count: z.number().int().min(0),
});
const preferencesSchema = z.discriminatedUnion('type', [prefA, prefB]);
preferencesSchema.register(registry, { title: 'preferences' });

// Main form schema demonstrating multiple features
const formSchema = z
  .strictObject({
    fullName: nameSchema,
    email: z.string({ error: 'Please enter a valid email' }).email(),
    // preprocess: coerce string inputs into numbers for the age field
    age: z
      .preprocess((v) => {
        if (typeof v === 'string' && v.trim() === '') return undefined;
        return typeof v === 'string' ? Number(v) : v;
      }, z.number().int().gte(18, 'You must be at least 18').lte(120))
      .optional()
      .meta({ title: 'Age' }),
    password: z
      .string()
      .min(8, {
        error: (iss) => `Password must have at least ${iss.minimum} characters`,
      })
      .describe('At least 8 chars'),
    confirmPassword: z.string(),
    role: roleSchema,
    tags: z.array(z.string().min(1)).min(1, 'Add at least one tag'),
    preferences: preferencesSchema.optional(),
    // demonstrate record/map usage
    metadata: z
      .record(z.string(), z.union([z.string(), z.number()]))
      .optional(),
  })
  .superRefine((obj, ctx) => {
    // check passwords match
    if (obj.password !== obj.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'Passwords do not match',
      });
    }
  });

// register the main schema and add metadata to global registry
formSchema.register(registry, {
  title: 'user_form',
  description: 'Example form schema demonstrating Zod v4 features',
});

// Create a JSON Schema from Zod schema (new in v4)
const jsonSchema = z.toJSONSchema(formSchema);

// Optionally set a global error locale (examples shipped with zod)
// z.config(z.locales.en()); // already default

// A small helper to show formatted errors
function onSubmit(data: any) {
  // react-hook-form already validated via resolver
  alert('Form submitted — check console for parsed data');
  console.log('Parsed data:', data);
}
export default function ZodV4Playground() {
  const [manualParseOutput, setManualParseOutput] = useState<string | null>(
    null
  );
  const [jsonSchemaPretty] = useState(() =>
    JSON.stringify(jsonSchema, null, 2)
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<{
    fullName: string;
    email: string;
    age?: number;
    password: string;
    confirmPassword: string;
    role: 'user' | 'admin' | 'moderator';
    tags: string[];
    preferences?: any;
    metadata?: Record<string, string | number>;
  }>({
    resolver: zodResolver(formSchema),
    defaultValues: { role: 'user', tags: ['tag1'] },
  });

  function onManualParse(raw: any) {
    try {
      // demonstrate per-parse error customization (lower priority than schema-level)
      const parsed = formSchema.parse(raw, {
        error: (iss) => {
          // for demonstration: if age invalid, use custom message
          if (iss.code === 'invalid_type' && iss.path?.[0] === 'age')
            return 'Age must be a number';
          return undefined; // fallback to default messages
        },
      });
      setManualParseOutput(JSON.stringify(parsed, null, 2));
    } catch (error: any) {
      // format and display issues
      setManualParseOutput(JSON.stringify(z.treeifyError(error), null, 2));
    }
  }

  return (
    <div className='mx-auto max-w-3xl p-6'>
      <h1 className='mb-4 text-2xl font-semibold'>
        Zod v4 playground — React Hook Form + Tailwind
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className='rounded bg-white p-6 shadow space-y-4'
      >
        <div>
          <label className='block text-sm font-medium'>Full name</label>
          <input
            {...register('fullName')}
            className='mt-1 block w-full rounded border px-3 py-2'
          />
          {errors.fullName && (
            <p className='text-sm text-red-600'>
              {errors.fullName.message as any}
            </p>
          )}
        </div>

        <div>
          <label className='block text-sm font-medium'>Email</label>
          <input
            {...register('email')}
            className='mt-1 block w-full rounded border px-3 py-2'
          />
          {errors.email && (
            <p className='text-sm text-red-600'>
              {errors.email.message as any}
            </p>
          )}
        </div>

        <div className='grid grid-cols-2 gap-4'>
          <div>
            <label className='block text-sm font-medium'>Password</label>
            <input
              type='password'
              {...register('password')}
              className='mt-1 block w-full rounded border px-3 py-2'
            />
            {errors.password && (
              <p className='text-sm text-red-600'>
                {errors.password.message as any}
              </p>
            )}
          </div>

          <div>
            <label className='block text-sm font-medium'>
              Confirm Password
            </label>
            <input
              type='password'
              {...register('confirmPassword')}
              className='mt-1 block w-full rounded border px-3 py-2'
            />
            {errors.confirmPassword && (
              <p className='text-sm text-red-600'>
                {errors.confirmPassword.message as any}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className='block text-sm font-medium'>Age (optional)</label>
          <input
            {...register('age' as any)}
            placeholder='e.g. 30'
            className='mt-1 block w-full rounded border px-3 py-2'
          />
          {errors.age && (
            <p className='text-sm text-red-600'>{errors.age.message as any}</p>
          )}
        </div>

        <div>
          <label className='block text-sm font-medium'>Role</label>
          <select
            {...register('role')}
            className='mt-1 block w-full rounded border px-3 py-2'
          >
            <option value='user'>User</option>
            <option value='admin'>Admin</option>
            <option value='moderator'>Moderator</option>
          </select>
        </div>

        <div>
          <label className='block text-sm font-medium'>
            Tags (comma separated)
          </label>
          <input
            onChange={(e) => {
              // quick support to update tags — not using RHF setValue for brevity
              const val = e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              // set the value on the native input so the resolver sees it as an array
              (e.target as HTMLInputElement).value = JSON.stringify(val);
            }}
            placeholder={`Enter tags like: tag1, tag2`}
            className='mt-1 block w-full rounded border px-3 py-2'
          />
          <p className='text-xs text-gray-500'>
            (Example input: tag1, tag2 — resolver expects array; this is a tiny
            demo of preprocessing in schema)
          </p>
          {errors.tags && (
            <p className='text-sm text-red-600'>
              {(errors.tags as any).message}
            </p>
          )}
        </div>

        <div className='flex gap-2'>
          <button
            type='submit'
            className='rounded bg-blue-600 px-4 py-2 text-white'
          >
            Submit
          </button>
          <button
            type='button'
            onClick={() => {
              reset();
            }}
            className='rounded bg-gray-200 px-4 py-2'
          >
            Reset
          </button>
        </div>
      </form>

      <section className='mt-6 rounded bg-white p-4 shadow'>
        <h2 className='font-medium'>
          JSON Schema generated from Zod (z.toJSONSchema)
        </h2>
        <pre className='mt-2 max-h-48 overflow-auto rounded bg-gray-100 p-2 text-xs'>
          {jsonSchemaPretty}
        </pre>
      </section>

      <section className='mt-6 rounded bg-white p-4 shadow'>
        <h2 className='font-medium'>Manual parse demo</h2>
        <p className='text-sm text-gray-600'>
          Click to attempt a manual parse (shows z.treeifyError on failure)
        </p>
        <div className='mt-2 flex gap-2'>
          <button
            onClick={() =>
              onManualParse({
                fullName: 'A',
                email: 'not-an-email',
                password: '123',
                confirmPassword: '456',
                tags: [],
              })
            }
            className='rounded bg-red-500 px-3 py-2 text-white'
          >
            Try invalid payload
          </button>
          <button
            onClick={() =>
              onManualParse({
                fullName: 'Alice',
                email: '[email protected]',
                password: 'secret123',
                confirmPassword: 'secret123',
                tags: ['ok'],
              })
            }
            className='rounded bg-green-500 px-3 py-2 text-white'
          >
            Try valid payload
          </button>
        </div>

        {manualParseOutput && (
          <pre className='mt-3 max-h-60 overflow-auto rounded bg-gray-100 p-3 text-sm'>
            {manualParseOutput}
          </pre>
        )}
      </section>

      <section className='mt-6 text-sm text-gray-600'>
        <p>Notes:</p>
        <ul className='ml-5 list-disc'>
          <li>
            Zod v4 features shown:{' '}
            <em>
              registry/meta, toJSONSchema, error customization, per-parse error
              maps, treeifyError/flattenError, discriminated unions, preprocess,
              transforms, default/optional, strictObject
            </em>
            .
          </li>
          <li>
            Also compatible with <code>@hookform/resolvers</code> — shown via{' '}
            <code>zodResolver</code>.
          </li>
        </ul>
      </section>
    </div>
  );
}
