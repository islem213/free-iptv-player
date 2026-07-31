// =============================
// Free IPTV
// app.js (Part 1)
// =============================

// ---------- Elements ----------

const video = document.getElementById("player");
const channelContainer = document.getElementById("channels");
const searchInput = document.getElementById("search");
const channelName = document.getElementById("channelName");
const statusBadge = document.getElementById("status");
const channelCount = document.getElementById("channelCount");

const playlistType = document.getElementById("playlistType");
const playlistSelect = document.getElementById("playlistSelect");

// ---------- Player ----------

const player = new Plyr(video);

let hls;

// ---------- Data ----------

let channels = [];

let currentChannel = null;

let favorites = loadFavorites();

const collapsedGroups = new Set();

function loadFavorites(){

    try{

        const stored =
        JSON.parse(
            localStorage.getItem("favorites") || "[]"
        );

        return Array.isArray(stored) ? stored : [];

    }catch(e){

        console.error("Could not read favorites:", e);

        return [];

    }

}

function saveFavorites(){

    try{

        localStorage.setItem(
            "favorites",
            JSON.stringify(favorites)
        );

    }catch(e){

        console.error("Could not save favorites:", e);

    }

}

// ---------- Playlists ----------

const playlists = {

    categories: [

        ["News","news"],
        ["Sports","sports"],
        ["Movies","movies"],
        ["Music","music"],
        ["Kids","kids"],
        ["Education","education"],
        ["Documentary","documentary"],
        ["All Channels","index"]

    ],

    countries: [

        ["Algeria","dz"],
        ["USA","us"],
        ["UK","uk"],
        ["France","fr"],
        ["Germany","de"],
        ["Italy","it"],
        ["Spain","es"],
        ["Morocco","ma"],
        ["Tunisia","tn"],
        ["Egypt","eg"]

    ]

};

// ---------- Status ----------

function setStatus(text, cls="secondary"){

    statusBadge.className =
    "badge text-bg-" + cls;

    statusBadge.textContent = text;

}

// ---------- Dropdown ----------

function populatePlaylists(){

    playlistSelect.innerHTML = "";

    const list =
    playlists[playlistType.value];

    list.forEach(item=>{

        const option =
        document.createElement("option");

        option.value = item[1];

        option.textContent = item[0];

        playlistSelect.appendChild(option);

    });

}

function getPlaylistURL(){

    const type =
    playlistType.value;

    const value =
    playlistSelect.value;

    if(type==="categories"){

        if(value==="index")
            return "https://iptv-org.github.io/iptv/index.m3u";

        return `https://iptv-org.github.io/iptv/categories/${value}.m3u`;

    }

    return `https://iptv-org.github.io/iptv/countries/${value}.m3u`;

}

// ---------- Parser ----------

function parseM3U(text){

    const list=[];

    const lines=text.split(/\r?\n/);

    let item=null;

    for(const lineRaw of lines){

        const line=lineRaw.trim();

        if(line.startsWith("#EXTINF")){

            item={

                name:
                line.slice(line.indexOf(",") + 1).trim(),

                logo:
                line.match(/tvg-logo="([^"]*)"/)?.[1] || "",

                group:
                line.match(/group-title="([^"]*)"/)?.[1] || "Other"

            };

        }

        else if(item && line.startsWith("http")){

            item.url=line;

            list.push(item);

            item=null;

        }

    }

    return list;

}

// ---------- Load Playlist ----------

let playlistRequestId = 0;

async function loadPlaylist(){

    const requestId = ++playlistRequestId;

    try{

        setStatus("Loading...","warning");

        channelCount.classList.add("d-none");

        channelContainer.innerHTML=
        `
        <div class="skeleton-list" aria-hidden="true">

            <div class="skeleton skeleton-group"></div>

            <div class="skeleton-row">

                <div class="skeleton skeleton-avatar"></div>

                <div class="skeleton skeleton-line"></div>

            </div>

            <div class="skeleton-row">

                <div class="skeleton skeleton-avatar"></div>

                <div class="skeleton skeleton-line short"></div>

            </div>

            <div class="skeleton-row">

                <div class="skeleton skeleton-avatar"></div>

                <div class="skeleton skeleton-line"></div>

            </div>

            <div class="skeleton-row">

                <div class="skeleton skeleton-avatar"></div>

                <div class="skeleton skeleton-line short"></div>

            </div>

            <div class="skeleton-row">

                <div class="skeleton skeleton-avatar"></div>

                <div class="skeleton skeleton-line"></div>

            </div>

            <div class="skeleton-row">

                <div class="skeleton skeleton-avatar"></div>

                <div class="skeleton skeleton-line"></div>

            </div>

            <div class="skeleton-row">

                <div class="skeleton skeleton-avatar"></div>

                <div class="skeleton skeleton-line short"></div>

            </div>

        </div>
        `;

        const response=
        await fetch(getPlaylistURL());

        if(!response.ok){

            throw new Error(
                "Playlist request failed: " +
                response.status
            );

        }

        const text=
        await response.text();

        if(requestId !== playlistRequestId)
            return;

        channels=parseM3U(text);

        renderChannels(channels);

        if(channels.length){

            playChannel(channels[0]);

        }

    }

    catch(e){

        if(requestId !== playlistRequestId)
            return;

        console.error(e);

        channelContainer.innerHTML=
        `
        <div class="error-state">

            <i class="bi bi-wifi-off icon text-danger"></i>

            <div class="title">

                Failed to load playlist

            </div>

            <div class="small">

                Check your connection and try again.

            </div>

            <button
                id="retryBtn"
                class="btn btn-outline-secondary btn-sm mt-2">

                Retry

            </button>

        </div>
        `;

        setStatus("Error","danger");

    }

}

// ---------- Render ----------

function renderChannels(list){

    channelContainer.innerHTML="";

    channelCount.classList.remove("d-none");

    channelCount.textContent =
        list.length + (list.length === 1 ? " channel" : " channels");

    if(list.length === 0){

        channelContainer.innerHTML=
        `
        <div class="empty-state">

            <i class="bi bi-search icon"></i>

            <div class="title">

                No channels found

            </div>

            <div class="small">

                Try a different search or playlist.

            </div>

        </div>
        `;

        return;

    }

    const groups=[...new Set(list.map(c=>c.group))];

    groups.forEach(group=>{

        const groupChannels =
            list.filter(c => c.group === group);

        const wrapper=
        document.createElement("div");

        wrapper.className="group";

        const header=
        document.createElement("div");

        header.className="group-header";

        header.dataset.group=group;

        const title=
        document.createElement("span");

        title.className="group-title";

        title.textContent=group;

        const count=
        document.createElement("span");

        count.className="group-count";

        count.textContent=groupChannels.length;

        const chevron=
        document.createElement("i");

        chevron.className="bi bi-chevron-down group-chevron";

        header.append(title, count, chevron);

        const body=
        document.createElement("div");

        body.className="group-body";

        if(collapsedGroups.has(group)){

            header.classList.add("collapsed");

            body.classList.add("hidden");

        }

        groupChannels.forEach(channel=>{

            const row=
            document.createElement("div");

            row.className="channel";

            row.dataset.url=channel.url;

            if(currentChannel && channel.url === currentChannel.url){

                row.classList.add("active");

            }

            const img=document.createElement("img");

            img.src=channel.logo;

            img.alt=channel.name;

            img.onerror=()=>{

                img.onerror=null;

                img.src="https://placehold.co/42x42?text=TV";

            };

            const info=document.createElement("div");

            info.className="channel-info";

            const name=document.createElement("div");

            name.className="channel-name";

            name.textContent=channel.name;

            const group=document.createElement("div");

            group.className="channel-group";

            group.textContent=channel.group;

            info.append(name, group);

            const favorite=document.createElement("div");

            favorite.className="favorite";

            const isFav =
                favorites.includes(channelKey(channel));

            favorite.textContent = isFav ? "★" : "☆";

            favorite.classList.toggle("on", isFav);

            row.append(img, info, favorite);

			row.onclick = () => {
				playChannel(channel);
			};

            favorite.onclick=(e)=>{

                e.stopPropagation();

                toggleFavorite(channelKey(channel));

            };

            body.appendChild(row);

        });

        wrapper.append(header, body);

        channelContainer.appendChild(wrapper);

    });

}

// ======================================
// Playback
// ======================================

function playChannel(channel){

    channelName.textContent = channel.name;

    setStatus("Loading...", "warning");

    currentChannel = channel;

    if(hls){
        hls.destroy();
        hls = null;
    }

    channelContainer
        .querySelectorAll(".channel")
        .forEach(row => {

            row.classList.toggle(
                "active",
                row.dataset.url === channel.url
            );

        });

    const header = channelContainer.querySelector(
        `.group-header[data-group="${CSS.escape(channel.group)}"]`
    );

    if(header){

        const body =
            header.parentElement.querySelector(".group-body");

        if(body && body.classList.contains("hidden")){

            body.classList.remove("hidden");

            header.classList.remove("collapsed");

            collapsedGroups.delete(channel.group);

        }

    }

    const isHLS =
        channel.url.includes(".m3u8");

    if(Hls.isSupported() && isHLS){

        hls = new Hls();

        hls.on(Hls.Events.MANIFEST_PARSED, () => {

            startPlayback();

        });

        hls.on(Hls.Events.ERROR, (event, data) => {

            console.error("HLS error:", data);

            if(!data.fatal)
                return;

            // Fatal: give up on hls.js and try native playback.
            if(hls){
                hls.destroy();
                hls = null;
            }

            setStatus("Playback Error", "danger");

            video.src = channel.url;

            startPlayback();

        });

        hls.loadSource(channel.url);

        hls.attachMedia(video);

    }
    else{

        video.src = channel.url;

        startPlayback();

    }

}

function startPlayback(){

    video.play().catch(err => {

        if(err && err.name === "AbortError")
            return;

        console.warn("Autoplay blocked:", err);

        setStatus("Click play to start", "warning");

    });

}

// ======================================
// Favorites
// ======================================

function channelKey(channel){

    return channel.url || channel.name;

}

function toggleFavorite(key){

    if(favorites.includes(key)){

        favorites =
            favorites.filter(f => f !== key);

    }else{

        favorites.push(key);

    }

    saveFavorites();

    renderChannels(filterChannels());

}

// ======================================
// Search
// ======================================

function filterChannels(){

    const q =
        searchInput.value
        .trim()
        .toLowerCase();

    if(q === "")
        return channels;

    return channels.filter(c =>

        c.name.toLowerCase().includes(q) ||

        c.group.toLowerCase().includes(q)

    );

}

// ======================================
// Events
// ======================================

searchInput.addEventListener("input", () => {

    renderChannels(
        filterChannels()
    );

});

playlistType.addEventListener("change", () => {

    populatePlaylists();

    loadPlaylist();

});

playlistSelect.addEventListener("change", () => {

    loadPlaylist();

});

// Delegated clicks: group headers + retry (survives DOM rebuilds).

channelContainer.addEventListener("click", (e) => {

    if(e.target.closest("#retryBtn")){

        loadPlaylist();

        return;

    }

    const header = e.target.closest(".group-header");

    if(!header) return;

    const body =
        header.parentElement.querySelector(".group-body");

    if(!body) return;

    const isCollapsed =
        body.classList.toggle("hidden");

    header.classList.toggle("collapsed", isCollapsed);

    if(isCollapsed)
        collapsedGroups.add(header.dataset.group);
    else
        collapsedGroups.delete(header.dataset.group);

});

// ======================================
// Player Events
// ======================================

video.addEventListener("playing", () => {

    setStatus("Playing", "success");

});

video.addEventListener("waiting", () => {

    setStatus("Buffering", "warning");

});

video.addEventListener("pause", () => {

    setStatus("Paused", "secondary");

});

video.addEventListener("error", () => {

    setStatus("Playback Error", "danger");

});

// ======================================
// Start
// ======================================

populatePlaylists();

loadPlaylist();