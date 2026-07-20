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

const playlistType = document.getElementById("playlistType");
const playlistSelect = document.getElementById("playlistSelect");

// ---------- Player ----------

const player = new Plyr(video);

let hls;

// ---------- Data ----------

let channels = [];

let favorites =
JSON.parse(localStorage.getItem("favorites") || "[]");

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
                line.split(",").pop(),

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

async function loadPlaylist(){

    try{

        setStatus("Loading...","warning");

        channelContainer.innerHTML=
        `
        <div class="text-center p-4">

            <div class="spinner-border"></div>

            <div class="mt-3">

                Loading playlist...

            </div>

        </div>
        `;

        const response=
        await fetch(getPlaylistURL());

        const text=
        await response.text();

        channels=parseM3U(text);

        renderChannels(channels);

        if(channels.length){

            playChannel(channels[0]);

        }

    }

    catch(e){

        console.error(e);

        channelContainer.innerHTML=
        "<div class='p-3 text-danger'>Failed to load playlist.</div>";

        setStatus("Error","danger");

    }

}

// ---------- Render ----------

function renderChannels(list){

    channelContainer.innerHTML="";

    const groups=[...new Set(list.map(c=>c.group))];

    groups.forEach(group=>{

        const header=
        document.createElement("div");

        header.className="group-header";

        header.textContent=group;

        channelContainer.appendChild(header);

        list.filter(c=>c.group===group)
        .forEach(channel=>{

            const row=
            document.createElement("div");

            row.className="channel";

            row.innerHTML=`

                <img
                src="${channel.logo}"
                onerror="this.src='https://placehold.co/42x42?text=TV'">

                <div class="channel-info">

                    <div class="channel-name">

                        ${channel.name}

                    </div>

                    <div class="channel-group">

                        ${channel.group}

                    </div>

                </div>

                <div class="favorite">

                    ${
                        favorites.includes(channel.name)
                        ? "⭐"
                        : "☆"
                    }

                </div>

            `;

			row.onclick = () => {
				playChannel(channel);
			};

            row.querySelector(".favorite").onclick=(e)=>{

                e.stopPropagation();

                toggleFavorite(channel.name);

            };

            channelContainer.appendChild(row);

        });

    });

}

// ======================================
// Playback
// ======================================

function playChannel(channel){

    channelName.textContent = channel.name;

    setStatus("Loading...", "warning");

    if(hls){
        hls.destroy();
    }

    if(Hls.isSupported()){

        hls = new Hls();

        hls.loadSource(channel.url);

        hls.attachMedia(video);

    }
    else{

        video.src = channel.url;

    }

    document
        .querySelectorAll(".channel")
        .forEach(c => c.classList.remove("active"));

}

// ======================================
// Favorites
// ======================================

function toggleFavorite(name){

    if(favorites.includes(name)){

        favorites =
            favorites.filter(f => f !== name);

    }else{

        favorites.push(name);

    }

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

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