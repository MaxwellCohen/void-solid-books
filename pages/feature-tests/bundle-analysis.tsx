export const layout = "!plain";

export default function BundleAnalysisPage() {
  return (
    <>
      <h1>bundle-analysis</h1>
      <p>
        Build-time feature. <code>ANALYZE=1 npm run build</code> adds rollup-plugin-visualizer to the client
        build and writes <code>feature-tests/.output/bundle-report.html</code> and a raw-data JSON report.
      </p>
    </>
  );
}
