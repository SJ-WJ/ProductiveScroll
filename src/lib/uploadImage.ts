import { supabase } from "./supabase";

/** Uploads an image to the user's folder in Supabase Storage and returns its public link. */
export async function uploadImage(file: File) {
  const { data } = await supabase.auth.getSession();
  const path = `${data.session?.user.id}/${crypto.randomUUID()}-${file.name}`;

  const { error } = await supabase.storage.from("capture-images").upload(path, file);
  if (error) throw error;

  return supabase.storage.from("capture-images").getPublicUrl(path).data.publicUrl;
}