import React, { useMemo, useState } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

const lang = {
  en: {
    title: 'Zod v4 Super Playground',
    subTitle: 'React Hook Form + Tailwind + Zod v4 features',
    name: 'Full name',
    email: 'Email',
    age: 'Age',
    plan: 'Plan',
    plan_free: 'Free',
    plan_premium: 'Premium',
    premiumCode: 'Premium Code',
    marketing: 'Marketing Opt-in',
    marketing_on: 'Enabled',
    marketing_off: 'Disabled',
    website: 'Website (optional)',
    birthdate: 'Birthdate',
    avatar: 'Avatar (image file, optional)',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    tags: 'Tags (comma separated)',
    submit: 'Submit',
    reset: 'Reset',
    tryInvalid: 'Try invalid payload',
    tryValid: 'Try valid payload',
    jsonschema: 'JSON Schema (z.toJSONSchema)',
    manualParse: 'Manual parse demo (treeified errors)',
    langToggle: 'Language',

    err_required: 'This field is required',
    err_name_min: 'Name must be at least 2 characters',
    err_email: 'Please enter a valid email address',
    err_age_number: 'Age must be a number',
    err_age_range: 'Age must be between 18 and 120',
    err_password_min: (min: number) =>
      `Password must be at least ${min} characters`,
    err_password_match: 'Passwords do not match',
    err_plan_code_required:
      'Premium users must provide a valid code (min 5 chars)',
    err_tags_min: 'Add at least one tag',
    err_http_literal: 'Select a supported HTTP code',
    err_file: 'Please upload a file',
  },
  ar: {
    title: 'ساحة لعب Zod v4 المتقدمة',
    subTitle: 'React Hook Form + Tailwind + ميزات Zod v4',
    name: 'الاسم الكامل',
    email: 'البريد الإلكتروني',
    age: 'العمر',
    plan: 'الخطة',
    plan_free: 'مجانية',
    plan_premium: 'مميزة',
    premiumCode: 'رمز المزايا',
    marketing: 'الاشتراك في التسويق',
    marketing_on: 'مُفعل',
    marketing_off: 'معطل',
    website: 'الموقع (اختياري)',
    birthdate: 'تاريخ الميلاد',
    avatar: 'الصورة الشخصية (اختياري)',
    password: 'كلمة المرور',
    confirmPassword: 'تأكيد كلمة المرور',
    tags: 'الوسوم (مفصولة بفواصل)',
    submit: 'إرسال',
    reset: 'إعادة ضبط',
    tryInvalid: 'تجربة بيانات غير صحيحة',
    tryValid: 'تجربة بيانات صحيحة',
    jsonschema: 'مخطط JSON (z.toJSONSchema)',
    manualParse: 'تجربة معالجة يدوية (أخطاء مُهيكلة)',
    langToggle: 'اللغة',

    err_required: 'هذه الخانة مطلوبة',
    err_name_min: 'يجب أن لا يقل الاسم عن حرفين',
    err_email: 'يُرجى إدخال بريد إلكتروني صالح',
    err_age_number: 'يجب أن يكون العمر رقمًا',
    err_age_range: 'يجب أن يكون العمر بين 18 و 120',
    err_password_min: (min: number) =>
      `يجب أن لا تقل كلمة المرور عن ${min} أحرف`,
    err_password_match: 'كلمتا المرور غير متطابقتين',
    err_plan_code_required:
      'يجب على مستخدمي الخطة المميزة إدخال رمز صحيح (5 أحرف على الأقل)',
    err_tags_min: 'أضف وسمًا واحدًا على الأقل',
    err_http_literal: 'اختر رمز HTTP مدعومًا',
    err_file: 'يرجى رفع ملف',
  },
};

type Locale = keyof typeof lang;

export default function SuperPlayground() {
  const [locale, setLocale] = useState<Locale>('en');
  const t = lang[locale];

  const registry = useMemo(
    () => z.registry<{ title: string; description?: string }>(),
    []
  );

  const schema = useMemo(() => {
    const nameSchema = z
      .string({ error: t.err_required })
      .min(2, { error: t.err_name_min })
      .max(50)
      .meta({ title: 'full_name' })
      .describe('User display name')
      .register(registry, { title: 'full_name' });

    const passwordSchema = z
      .string({ error: t.err_required })
      .min(8, { error: t.err_password_min(8) });

    const preferencesA = z.object({
      type: z.literal('A'),
      color: z.string().min(3),
    });
    const preferencesB = z.object({
      type: z.literal('B'),
      count: z.number().int().min(0),
    });
    const preferencesSchema = z.discriminatedUnion('type', [
      preferencesA,
      preferencesB,
    ]);

    const schema = z
      .strictObject({
        fullName: nameSchema,
        email: z.string({ error: t.err_email }).email(),
        age: z.coerce
          .number({ error: t.err_age_number })
          .int({ error: t.err_age_number })
          .gte(18, { error: t.err_age_range })
          .lte(120, { error: t.err_age_range })
          .overwrite((v) => (v > 120 ? 120 : v)),
        plan: z.enum(['free', 'premium']).default('free'),
        premiumCode: z.string().optional(),
        marketingOptIn: z.stringbool(),
        website: z.string().url().optional(),
        birthdate: z.iso.date(),
        avatar: z
          .preprocess(
            (input) => {
              if (input instanceof FileList) return input.item(0) ?? undefined;
              return input;
            },
            z.file({ error: t.err_file })
          )
          .optional(),
        password: passwordSchema,
        confirmPassword: z.string({ error: t.err_required }),
        tags: z.array(z.string().min(1)).min(1, { error: t.err_tags_min }),
        preferences: preferencesSchema.optional(),
      })
      .superRefine((obj, ctx) => {
        if (obj.password !== obj.confirmPassword) {
          ctx.addIssue({
            code: 'custom',
            path: ['confirmPassword'],
            message: t.err_password_match,
          });
        }
        if (
          obj.plan === 'premium' &&
          (!obj.premiumCode || obj.premiumCode.length < 5)
        ) {
          ctx.addIssue({
            code: 'custom',
            path: ['premiumCode'],
            message: t.err_plan_code_required,
          });
        }
      })
      .register(registry, {
        title: 'super_form',
        description: 'Demonstrates many v4 features',
      });

    return schema;
  }, [registry, t]);

  const jsonSchema = useMemo(() => z.toJSONSchema(schema), [schema]);

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      plan: 'free',
      marketingOptIn: false as any,
      tags: ['demo'],
    } as any,
  });

  return (
    <div className='mx-auto max-w-4xl p-6'>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <h1 className='text-2xl font-semibold'>{t.title}</h1>
          <p className='text-sm text-gray-600'>{t.subTitle}</p>
        </div>
        <div className='flex items-center gap-2'>
          <label className='text-sm'>{t.langToggle}</label>
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            className='rounded border px-2 py-1'
          >
            <option value='en'>English</option>
            <option value='ar'>العربية</option>
          </select>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(
          (data) => {
            console.log('Parsed data:', data);
            alert('OK');
          },
          (errors) => {
            console.log('Errors:', errors);
          }
        )}
        className='rounded bg-white p-6 shadow space-y-4'
      >
        <div>
          <label className='block text-sm font-medium'>{t.name}</label>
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
          <label className='block text-sm font-medium'>{t.email}</label>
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

        <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
          <div>
            <label className='block text-sm font-medium'>{t.age}</label>
            <input
              {...register('age' as any)}
              className='mt-1 block w-full rounded border px-3 py-2'
            />
            {errors.age && (
              <p className='text-sm text-red-600'>
                {errors.age.message as any}
              </p>
            )}
          </div>

          <div>
            <label className='block text-sm font-medium'>{t.plan}</label>
            <select
              {...register('plan')}
              className='mt-1 block w-full rounded border px-3 py-2'
            >
              <option value='free'>{t.plan_free}</option>
              <option value='premium'>{t.plan_premium}</option>
            </select>
          </div>

          <div>
            <label className='block text-sm font-medium'>{t.marketing}</label>
            <select
              {...register('marketingOptIn' as any)}
              className='mt-1 block w-full rounded border px-3 py-2'
            >
              <option value='false'>{t.marketing_off}</option>
              <option value='true'>{t.marketing_on}</option>
            </select>
          </div>
        </div>

        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <div>
            <label className='block text-sm font-medium'>{t.premiumCode}</label>
            <input
              {...register('premiumCode')}
              className='mt-1 block w-full rounded border px-3 py-2'
            />
            {errors.premiumCode && (
              <p className='text-sm text-red-600'>
                {errors.premiumCode.message as any}
              </p>
            )}
          </div>
        </div>

        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <div>
            <label className='block text-sm font-medium'>{t.website}</label>
            <input
              {...register('website')}
              className='mt-1 block w-full rounded border px-3 py-2'
            />
            {errors.website && (
              <p className='text-sm text-red-600'>
                {errors.website.message as any}
              </p>
            )}
          </div>

          <div>
            <label className='block text-sm font-medium'>{t.birthdate}</label>
            <input
              type='date'
              {...register('birthdate' as any)}
              className='mt-1 block w-full rounded border px-3 py-2'
            />
            {errors.birthdate && (
              <p className='text-sm text-red-600'>
                {errors.birthdate.message as any}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className='block text-sm font-medium'>{t.avatar}</label>
          <input
            type='file'
            accept='image/*'
            {...register('avatar' as any)}
            className='mt-1 block w-full rounded border px-3 py-2'
          />
          {errors.avatar && (
            <p className='text-sm text-red-600'>
              {errors.avatar.message as any}
            </p>
          )}
        </div>

        <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
          <div>
            <label className='block text-sm font-medium'>{t.password}</label>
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
              {t.confirmPassword}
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
          <label className='block text-sm font-medium'>{t.tags}</label>
          <input
            onChange={(e) => {
              const val = e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              setValue('tags' as any, val as any, {
                shouldValidate: true,
                shouldDirty: true,
              });
            }}
            placeholder='tag1, tag2'
            className='mt-1 block w-full rounded border px-3 py-2'
          />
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
            {t.submit}
          </button>
          <button
            type='button'
            onClick={() => reset()}
            className='rounded bg-gray-200 px-4 py-2'
          >
            {t.reset}
          </button>
        </div>
      </form>

      <section className='mt-6 rounded bg-white p-4 shadow'>
        <h2 className='font-medium'>{t.jsonschema}</h2>
        <pre className='mt-2 max-h-56 overflow-auto rounded bg-gray-100 p-2 text-xs'>
          {JSON.stringify(jsonSchema, null, 2)}
        </pre>
      </section>

      <section className='mt-6 rounded bg-white p-4 shadow'>
        <h2 className='font-medium'>{t.manualParse}</h2>
        <div className='mt-2 flex gap-2'>
          <button
            onClick={() => {
              try {
                schema.parse({});
              } catch (e: any) {
                alert(JSON.stringify(z.treeifyError(e), null, 2));
              }
            }}
            className='rounded bg-red-500 px-3 py-2 text-white'
          >
            {t.tryInvalid}
          </button>
          <button
            onClick={() => {
              try {
                const ok = schema.parse({
                  fullName: 'Alice',
                  email: '[email protected]',
                  age: 30,
                  plan: 'free',
                  marketingOptIn: false,
                  birthdate: '2020-01-01',
                  password: 'secret123',
                  confirmPassword: 'secret123',
                  tags: ['ok'],
                });
                alert(JSON.stringify(ok, null, 2));
              } catch {}
            }}
            className='rounded bg-green-600 px-3 py-2 text-white'
          >
            {t.tryValid}
          </button>
        </div>
      </section>
    </div>
  );
}
