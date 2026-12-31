import "server-only";
import { createHash } from "node:crypto";

const FOLDER = "hamdan/bags";

function config() {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) {
    throw new Error("The CLOUDINARY_ settings are missing. See .env.example.");
  }
  return { cloud, key, secret };
}

function signature(params: Record<string, string>, secret: string) {
  const text = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1")
    .update(text + secret)
    .digest("hex");
}

/**
 * Lets an admin's browser send one photo straight to Cloudinary. The signature
 * fixes the folder, file types and size, and the secret stays on the server.
 * The photo is shrunk before it is stored, to save storage.
 */
export function signUpload() {
  const { cloud, key, secret } = config();
  const params = {
    allowed_formats: "jpg,png,webp,heic,avif",
    folder: FOLDER,
    timestamp: String(Math.floor(Date.now() / 1000)),
    transformation: "c_limit,w_1600,h_1600,q_auto:good,f_webp",
  };
  return {
    url: `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    fields: { ...params, api_key: key, signature: signature(params, secret) },
  };
}

/** Only photos from this shop's own Cloudinary account are accepted. */
export function isOurPhoto(url: string) {
  const { cloud } = config();
  return (
    url.startsWith(`https://res.cloudinary.com/${cloud}/image/upload/`) &&
    /^[\w:/.-]+$/.test(url)
  );
}

/** Deletes photos uploaded from the admin panel. Sample photos are left alone. */
export async function deletePhotos(urls: string[]) {
  const { cloud, key, secret } = config();
  await Promise.allSettled(
    urls.map((url) => {
      const id = url.match(/\/v\d+\/(.+)\.\w+$/)?.[1];
      if (!id?.startsWith(`${FOLDER}/`)) return;
      const params = {
        invalidate: "true",
        public_id: id,
        timestamp: String(Math.floor(Date.now() / 1000)),
      };
      return fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/destroy`, {
        method: "POST",
        body: new URLSearchParams({
          ...params,
          api_key: key,
          signature: signature(params, secret),
        }),
      });
    }),
  );
}
