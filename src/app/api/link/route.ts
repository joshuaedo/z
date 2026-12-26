import { getAuthSession } from "@/lib/auth";
import axios from "axios";

export async function GET(req: Request) {
  const session = await getAuthSession();

  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const a = new URL(req.url);
  const href = a.searchParams.get("url");

  if (!href) {
    return new Response("Invalid href", { status: 400 });
  }

  const res = await axios.get(href);

  const titleMatch = res.data.match(/<title>(.*?)<\/title>/);
  const title = titleMatch ? titleMatch[1] : "";

  const descriptionMatch = res.data.match(
    /<meta name="description" content="(.*?)">/
  );
  const description = descriptionMatch ? descriptionMatch[1] : "";

  const imageMatch = res.data.match(
    /<meta property="og:image" content="(.*?)">/
  );
  const url = imageMatch ? imageMatch[1] : "";

  const jsonResponse = JSON.stringify({
    success: 1,
    meta: {
      title,
      description,
      image: {
        url,
      },
    },
  });

  return new Response(jsonResponse);
}
