const SUPABASE_URL = "https://jsadxbyftyhaitpkznpo.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_CoXFcKcqDamIPQh9bvQZFw_aaR_zl2U";

window.currentPlayer = null;
let supabaseClient = null;
let currentUser = null;

window.playersDatabaseReady = (async () => {

    if (!window.supabase) {
        throw new Error("The Supabase JavaScript client did not load.");
    }

    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
    if (sessionError) {
        throw sessionError;
    }

    currentUser = sessionData.session && sessionData.session.user;
    if (!currentUser) {
        const { data, error } = await supabaseClient.auth.signInAnonymously();
        if (error) {
            throw error;
        }
        currentUser = data.user;
    }

    const { data: player, error: playerError } = await supabaseClient
        .from("players")
        .select("id, user_id, name, highest_score")
        .eq("user_id", currentUser.id)
        .maybeSingle();

    if (playerError) {
        throw playerError;
    }

    window.currentPlayer = player;
    return player;
})();

window.playersDatabaseReady.catch((error) => {
    console.error("Unable to initialize the shared players database:", error);
});

window.createPlayer = async (name) => {
    if (typeof name !== "string") {
        throw new TypeError("Player name must be a string.");
    }

    const playerName = name.trim();
    if (!playerName) {
        throw new Error("Player name cannot be empty.");
    }
    if (playerName.length > 30) {
        throw new Error("Player name cannot exceed 30 characters.");
    }

    const existingPlayer = await window.playersDatabaseReady;
    if (existingPlayer) {
        throw new Error("This browser already has a player profile.");
    }

    const { data: player, error } = await supabaseClient
        .from("players")
        .insert({
            user_id: currentUser.id,
            name: playerName,
            highest_score: 0
        })
        .select("id, user_id, name, highest_score")
        .single();

    if (error) {
        throw error;
    }

    window.currentPlayer = player;
    return player;
};

window.updatePlayerScore = async (score) => {
    await window.playersDatabaseReady;
    const player = window.currentPlayer;
    if (!player) {
        throw new Error("Create a player profile before saving a score.");
    }
    if (!Number.isSafeInteger(score) || score < 0) {
        throw new TypeError("Score must be a non-negative integer.");
    }
    if (score <= player.highest_score) {
        return false;
    }

    const { data: updatedPlayer, error } = await supabaseClient
        .from("players")
        .update({ highest_score: score })
        .eq("user_id", currentUser.id)
        .lt("highest_score", score)
        .select("id, user_id, name, highest_score")
        .single();

    if (error) {
        throw error;
    }

    window.currentPlayer = updatedPlayer;
    return true;
};

window.getLeaderboard = async () => {
    await window.playersDatabaseReady;

    const { data: players, error } = await supabaseClient
        .from("players")
        .select("name, highest_score")
        .order("highest_score", { ascending: false })
        .order("name", { ascending: true })
        .limit(10);

    if (error) {
        throw error;
    }

    return players;
};
