import { Head, Html, Main, NextScript } from 'next/document';

const MyDocument = () => {
  return (
    <Html
      lang='en'
      dir='ltr'
      suppressHydrationWarning
      data-scroll-behavior='smooth'
    >
      <Head />
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
};

export default MyDocument;
