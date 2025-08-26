import ZodV4Playground from '@/components/zod-v4-playground/2';
import App from '@/components/zod-v4-playground/3';
import SuperPlayground from '@/components/zod-v4-playground/Super';

export default function Home() {
  return (
    <main className='flex min-h-screen w-screen flex-col justify-center space-y-20'>
      {/* <One /> */}
      <ZodV4Playground />
      <App />
      <SuperPlayground />
    </main>
  );
}
