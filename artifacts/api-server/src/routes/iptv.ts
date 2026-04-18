import { Router, type IRouter } from "express";
import {
  GetCategoriesResponse,
  GetChannelsQueryParams,
  GetChannelsResponse,
  FetchStreamByIdParams,
  FetchStreamByIdResponse,
  GetEpgParams,
  GetEpgResponse,
  GetFeaturedChannelsResponse,
} from "@workspace/api-zod";
import {
  getLiveCategories,
  getLiveStreams,
  getStreamUrl,
  getShortEpg,
  selectFeaturedChannels,
} from "../lib/xtream";
import { makeProxyUrl } from "./hls-proxy";

const router: IRouter = Router();

router.get("/iptv/categories", async (req, res): Promise<void> => {
  try {
    const categories = await getLiveCategories();
    res.json(GetCategoriesResponse.parse(categories));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch categories");
    res.status(500).json({ error: "upstream_error", message: "Failed to fetch categories" });
  }
});

router.get("/iptv/channels", async (req, res): Promise<void> => {
  const parsed = GetChannelsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "invalid_params", message: parsed.error.message });
    return;
  }

  try {
    let channels = await getLiveStreams(parsed.data.category_id);

    if (parsed.data.search) {
      const search = parsed.data.search.toLowerCase();
      channels = channels.filter(ch => ch.name.toLowerCase().includes(search));
    }

    res.json(GetChannelsResponse.parse(channels));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch channels");
    res.status(500).json({ error: "upstream_error", message: "Failed to fetch channels" });
  }
});

router.get("/iptv/stream/:stream_id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.stream_id) ? req.params.stream_id[0] : req.params.stream_id;
  
  const parsed = FetchStreamByIdParams.safeParse({ stream_id: rawId });
  if (!parsed.success) {
    res.status(400).json({ error: "invalid_params", message: parsed.error.message });
    return;
  }

  try {
    const streamId = parsed.data.stream_id;
    const rawUrl = getStreamUrl(streamId);
    // Proxy the stream through the API server to avoid mixed-content (HTTP→HTTPS) issues
    const url = makeProxyUrl(rawUrl);
    const directUrl = makeProxyUrl(rawUrl.replace(".m3u8", ".ts"));

    const transcodeUrl = `/api/iptv/transcode/${streamId}/stream.m3u8`;

    res.json(FetchStreamByIdResponse.parse({
      stream_id: parseInt(streamId, 10),
      name: `Channel ${streamId}`,
      url,
      direct_url: directUrl,
      transcode_url: transcodeUrl,
      container: "m3u8",
    }));
  } catch (err) {
    req.log.error({ err }, "Failed to get stream URL");
    res.status(500).json({ error: "upstream_error", message: "Failed to get stream URL" });
  }
});

router.get("/iptv/epg/:stream_id", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.stream_id) ? req.params.stream_id[0] : req.params.stream_id;
  
  const parsed = GetEpgParams.safeParse({ stream_id: rawId });
  if (!parsed.success) {
    res.status(400).json({ error: "invalid_params", message: parsed.error.message });
    return;
  }

  try {
    const programs = await getShortEpg(parsed.data.stream_id);
    const current = programs[0] ?? null;
    const upcoming = programs.slice(1);

    res.json(GetEpgResponse.parse({
      stream_id: parseInt(parsed.data.stream_id, 10),
      current: current ?? undefined,
      upcoming: upcoming.length > 0 ? upcoming : undefined,
    }));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch EPG");
    res.status(500).json({ error: "upstream_error", message: "Failed to fetch EPG" });
  }
});

router.get("/iptv/featured", async (req, res): Promise<void> => {
  try {
    const channels = await getLiveStreams();
    const featured = selectFeaturedChannels(channels, 20);
    res.json(GetFeaturedChannelsResponse.parse(featured));
  } catch (err) {
    req.log.error({ err }, "Failed to fetch featured channels");
    res.status(500).json({ error: "upstream_error", message: "Failed to fetch featured channels" });
  }
});

export default router;
