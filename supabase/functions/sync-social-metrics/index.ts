// Supabase Edge Function: sync-social-metrics
// Syncs YouTube Data API v3 and Instagram Graph API
// Stores daily snapshots in public.account_metrics_daily

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const YOUTUBE_API_KEY = Deno.env.get("YOUTUBE_API_KEY");
    const META_GRAPH_TOKEN = Deno.env.get("META_GRAPH_ACCESS_TOKEN");

    // Fetch accounts to sync
    const { data: accounts, error: accError } = await supabaseClient
      .from("social_accounts")
      .select("*, platforms(slug)")
      .eq("is_active", true);

    if (accError) throw accError;

    const results = [];
    const todayStr = new Date().toISOString().split("T")[0];

    for (const acc of accounts) {
      if (acc.platforms?.slug === "youtube" && acc.channel_id && YOUTUBE_API_KEY) {
        // Public channel statistics via YouTube Data API v3
        const ytRes = await fetch(
          `https://www.googleapis.com/youtube/v3/channels?part=statistics,snippet&id=${acc.channel_id}&key=${YOUTUBE_API_KEY}`
        );
        const ytData = await ytRes.json();

        if (ytData.items && ytData.items.length > 0) {
          const stats = ytData.items[0].statistics;
          const lifetimeViews = parseInt(stats.viewCount || "0");
          const lifetimeSubs = parseInt(stats.subscriberCount || "0");
          const lifetimePosts = parseInt(stats.videoCount || "0");

          // Upsert snapshot
          await supabaseClient.from("account_metrics_daily").upsert({
            account_id: acc.id,
            date: todayStr,
            lifetime_views: lifetimeViews,
            lifetime_subscribers: lifetimeSubs,
            lifetime_posts: lifetimePosts,
          });

          await supabaseClient
            .from("social_accounts")
            .update({
              last_refreshed_at: new Date().toISOString(),
              data_source: "PUBLIC_API",
            })
            .eq("id", acc.id);

          results.push({ id: acc.id, status: "SYNCED_YOUTUBE" });
        }
      } else if (acc.platforms?.slug === "instagram" && acc.instagram_id && META_GRAPH_TOKEN) {
        // Instagram Insights via Meta Graph API
        const igRes = await fetch(
          `https://graph.facebook.com/v19.0/${acc.instagram_id}?fields=followers_count,media_count,name&access_token=${META_GRAPH_TOKEN}`
        );
        const igData = await igRes.json();

        if (igData.followers_count !== undefined) {
          await supabaseClient.from("account_metrics_daily").upsert({
            account_id: acc.id,
            date: todayStr,
            lifetime_subscribers: igData.followers_count,
            lifetime_posts: igData.media_count,
          });

          await supabaseClient
            .from("social_accounts")
            .update({
              last_refreshed_at: new Date().toISOString(),
              data_source: "PUBLIC_API",
            })
            .eq("id", acc.id);

          results.push({ id: acc.id, status: "SYNCED_INSTAGRAM" });
        }
      }
    }

    return new Response(JSON.stringify({ success: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
