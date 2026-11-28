declare module "*&as=srcset" {
  const srcset: string;
  export default srcset;
}
declare module "*&as=metadata" {
  const meta: { src: string; width: number; height: number; format: string };
  export default meta;
}
declare module "*.css?inline" {
  const css: string;
  export default css;
}
declare module "*?url" {
  const url: string;
  export default url;
}
