import { NextResponse } from "next/server";

export const runtime = 'edge';


export async function POST(request) {
  try {
    const body = await request.json();
    const query = body.query || "";

    if (!query.trim()) {
      return NextResponse.json(
        { error: "Query is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing YOUTUBE_API_KEY" },
        { status: 500 }
      );
    }

    const params = new URLSearchParams({
      part: "snippet",
      q: query,
      type: "video",
      maxResults: "3",
      safeSearch: "moderate",
    });

    const url = `https://www.googleapis.com/youtube/v3/search?${params.toString()}&key=${apiKey}`;

    const ytRes = await fetch(url);
    if (!ytRes.ok) {
      const text = await ytRes.text();
      console.error("YouTube API error:", text);
      return NextResponse.json(
        { error: "YouTube API request failed" },
        { status: 500 }
      );
    }

    const data = await ytRes.json();

    const videos =
      (data.items || []).map((item) => ({
        id: item.id.videoId,
        title: item.snippet.title,
        thumbnail:
          item.snippet.thumbnails?.medium?.url ||
          item.snippet.thumbnails?.default?.url ||
          "",
        channelTitle: item.snippet.channelTitle,
        url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      })) || [];

    return NextResponse.json({ videos });
  } catch (error) {
    console.error("YouTube search error:", error);
    return NextResponse.json(
      { error: "Something went wrong searching YouTube" },
      { status: 500 }
    );
  }
}
