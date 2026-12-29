// TEMP: phone-width frames for checking the homepage on a preview. Removed before merge.
export default function StripTest({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return <Frames searchParams={searchParams} />;
}

async function Frames({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = 'strip-demo' } = await searchParams;
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: 8 }}>
      {[320, 375, 430].map((w) => (
        <iframe key={w} src={`/?${q}`} width={w} height={1900} style={{ border: '1px solid #999' }} title={`${w}px`} />
      ))}
    </div>
  );
}
