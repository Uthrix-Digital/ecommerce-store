// Renders schema.org data (lib/structured-data.ts) as a JSON-LD script tag.
// `<` is escaped so text from the database (a product description) can never
// close the script tag early.
const JsonLd = ({ data }: { data: object | null }) => {
  if (!data) return null;
  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
};

export default JsonLd;
