declare module "*.html" {
  const content: string;
  export default content;
}

declare module "*.css" {
  const content: string;
  export default content;
}

interface ImportMetaEnv {
  readonly VITE_BASE_URL?: string;
  // json object of item ids to booleans, e.g. {"afterplat":true}
  readonly VITE_TEASERS?: string;
}
