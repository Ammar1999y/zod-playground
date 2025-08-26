import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';

// Zod 4 schema with new features
const userSchema = z
  .object({
    email: z
      .email()
      .meta({ title: 'User Email' })
      .describe("User's Email Address"),
    password: z
      .string()
      .min(8, { error: 'Password must be at least 8 characters' }),
    age: z
      .int()
      .min(18, { error: 'Must be 18 or older' })
      .meta({ examples: [18, 30] }),
    color: z
      .enum(['red', 'green', 'blue'])
      .meta({ description: 'Favorite color' }),
    birthdate: z.iso.date().describe('Birthdate in ISO format'),
  })
  .meta({ id: 'user_form', title: 'User Registration' });

// React Hook Form setup using Zod resolver and 'onChange' mode
const One = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(userSchema),
    mode: 'onChange',
  });

  return (
    <form onSubmit={handleSubmit((data) => console.log(data))}>
      <label>
        Email
        <input {...register('email')} />
        {errors.email?.message && <span>{errors.email.message}</span>}
      </label>
      <label>
        Password
        <input type='password' {...register('password')} />
        {errors.password?.message && <span>{errors.password.message}</span>}
      </label>
      <label>
        Age
        <input type='number' {...register('age', { valueAsNumber: true })} />
        {errors.age?.message && <span>{errors.age.message}</span>}
      </label>
      <label>
        Favorite Color
        <select {...register('color')}>
          <option value=''>Select...</option>
          <option value='red'>Red</option>
          <option value='green'>Green</option>
          <option value='blue'>Blue</option>
        </select>
        {errors.color?.message && <span>{errors.color.message}</span>}
      </label>
      <label>
        Birthdate
        <input type='date' {...register('birthdate')} />
        {errors.birthdate?.message && <span>{errors.birthdate.message}</span>}
      </label>
      <input type='submit' />
    </form>
  );
};

export default One;
