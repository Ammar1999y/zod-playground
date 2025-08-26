import React, { useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const userRegistrationSchema = z
  .object({
    username: z
      .string({
        error: (issue) => {
          if (issue.code === 'invalid_type') return 'Username must be text.';
          // @ts-ignore v4 provides input on the issue
          if (
            issue.input === undefined ||
            issue.input === null ||
            issue.input === ''
          ) {
            return 'Username is required.';
          }
          return 'Invalid username.';
        },
      })
      .min(3, { error: 'Username must be at least 3 characters long.' })
      .transform((val) => val.toLowerCase()),

    email: z.string().email({ error: 'Please provide a valid email address.' }),

    age: z.coerce
      .number({ error: 'Age must be a number.' })
      .int({ error: 'Age must be a whole number.' })
      .positive({ error: 'Age must be a positive number.' })
      .min(18, { error: 'You must be at least 18 years old.' }),

    password: z
      .string()
      .min(8, { error: 'Password must be at least 8 characters.' })
      .regex(/[A-Z]/, {
        error: 'Password must contain at least one uppercase letter.',
      })
      .regex(/[0-9]/, { error: 'Password must contain at least one number.' }),

    confirmPassword: z.string(),

    userType: z
      .enum(['free', 'premium'], { error: 'Please select a user type.' })
      .default('free'),

    acceptTerms: z.boolean().refine((val) => val === true, {
      message: 'You must accept the terms and conditions to proceed.',
    }),

    premiumFeatureCode: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['confirmPassword'],
        message: 'Passwords do not match.',
      });
    }
    if (
      data.userType === 'premium' &&
      (!data.premiumFeatureCode || data.premiumFeatureCode.length < 5)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['premiumFeatureCode'],
        message:
          'Premium users must provide a valid feature code (min 5 chars).',
      });
    }
  });

type UserRegistrationData = z.output<typeof userRegistrationSchema>;
type UserRegistrationInput = z.input<typeof userRegistrationSchema>;

export default function App() {
  const [submittedData, setSubmittedData] =
    useState<UserRegistrationData | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<UserRegistrationInput>({
    resolver: zodResolver(userRegistrationSchema),
    defaultValues: { userType: 'free', acceptTerms: false },
  });

  const userType = watch('userType');

  const processForm = (raw: UserRegistrationInput) => {
    const parsed = userRegistrationSchema.parse(raw);
    console.log('Validation successful!', parsed);
    setSubmittedData(parsed);
  };

  return (
    <div className='flex min-h-screen items-center justify-center bg-gray-900 p-4 font-sans'>
      <div className='w-full max-w-2xl'>
        <h1 className='mb-8 text-center text-4xl font-bold text-white'>
          Zod v4 Registration
        </h1>

        <form
          onSubmit={handleSubmit(processForm)}
          className='rounded-lg bg-gray-800 p-8 shadow-2xl space-y-6'
        >
          <div>
            <label
              htmlFor='username'
              className='mb-2 block font-medium text-gray-300'
            >
              Username
            </label>
            <input
              id='username'
              {...register('username')}
              className='w-full rounded-md border border-gray-600 bg-gray-700 p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
            {errors.username?.message && (
              <p className='mt-2 text-sm text-red-400'>
                {errors.username.message as any}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor='email'
              className='mb-2 block font-medium text-gray-300'
            >
              Email
            </label>
            <input
              id='email'
              type='email'
              {...register('email')}
              className='w-full rounded-md border border-gray-600 bg-gray-700 p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
            {errors.email?.message && (
              <p className='mt-2 text-sm text-red-400'>
                {errors.email.message as any}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor='age'
              className='mb-2 block font-medium text-gray-300'
            >
              Age
            </label>
            <input
              id='age'
              type='number'
              {...register('age' as any)}
              className='w-full rounded-md border border-gray-600 bg-gray-700 p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
            {errors.age?.message && (
              <p className='mt-2 text-sm text-red-400'>
                {errors.age.message as any}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor='password'
              className='mb-2 block font-medium text-gray-300'
            >
              Password
            </label>
            <input
              id='password'
              type='password'
              {...register('password')}
              className='w-full rounded-md border border-gray-600 bg-gray-700 p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
            {errors.password?.message && (
              <p className='mt-2 text-sm text-red-400'>
                {errors.password.message as any}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor='confirmPassword'
              className='mb-2 block font-medium text-gray-300'
            >
              Confirm Password
            </label>
            <input
              id='confirmPassword'
              type='password'
              {...register('confirmPassword')}
              className='w-full rounded-md border border-gray-600 bg-gray-700 p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
            {errors.confirmPassword?.message && (
              <p className='mt-2 text-sm text-red-400'>
                {errors.confirmPassword.message as any}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor='userType'
              className='mb-2 block font-medium text-gray-300'
            >
              User Type
            </label>
            <select
              id='userType'
              {...register('userType')}
              className='w-full rounded-md border border-gray-600 bg-gray-700 p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
            >
              <option value='free'>Free</option>
              <option value='premium'>Premium</option>
            </select>
            {errors.userType?.message && (
              <p className='mt-2 text-sm text-red-400'>
                {errors.userType.message as any}
              </p>
            )}
          </div>

          {userType === 'premium' && (
            <div className='transition-all duration-500 ease-in-out'>
              <label
                htmlFor='premiumFeatureCode'
                className='mb-2 block font-medium text-gray-300'
              >
                Premium Feature Code
              </label>
              <input
                id='premiumFeatureCode'
                {...register('premiumFeatureCode')}
                className='w-full rounded-md border border-gray-600 bg-gray-700 p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                placeholder='Enter your premium code'
              />
              {errors.premiumFeatureCode?.message && (
                <p className='mt-2 text-sm text-red-400'>
                  {errors.premiumFeatureCode.message as any}
                </p>
              )}
            </div>
          )}

          <div className='flex items-center'>
            <input
              id='acceptTerms'
              type='checkbox'
              {...register('acceptTerms')}
              className='h-5 w-5 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500'
            />
            <label htmlFor='acceptTerms' className='ml-3 text-gray-300'>
              I accept the terms and conditions
            </label>
          </div>
          {errors.acceptTerms?.message && (
            <p className='-mt-4 text-sm text-red-400'>
              {errors.acceptTerms.message as any}
            </p>
          )}

          <button
            type='submit'
            className='w-full rounded-md bg-blue-600 px-4 py-3 font-bold text-white transition duration-300 hover:bg-blue-700'
          >
            Register
          </button>
        </form>

        {submittedData && (
          <div className='mt-8 rounded-lg bg-gray-800 p-6 shadow-2xl'>
            <h2 className='mb-4 text-2xl font-bold text-green-400'>
              Form Submitted Successfully!
            </h2>
            <pre className='overflow-x-auto rounded-md bg-gray-900 p-4 text-white'>
              {JSON.stringify(submittedData, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
