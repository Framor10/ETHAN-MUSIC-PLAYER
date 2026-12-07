/*
====================================
MicSir Music Player
====================================

Features:
✔ Load MP3 Folder
✔ Playlist
✔ Play / Pause
✔ Next Song
✔ Previous Song
✔ Shuffle
✔ Favorites
✔ Most Played
✔ Theme Switching
✔ Auto Play Next Song
*/

const audioPlayer = document.getElementById('audioPlayer');
const playlistElement = document.getElementById('playlist');
const songTitle = document.getElementById('songTitle');

let songs = [];
let currentSongIndex = 0;
let isShuffle = false;

// Save favorites
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// Play count tracker
let playCounts = JSON.parse(localStorage.getItem("playCounts")) || {};

// =============================
// LOAD MP3 FILES
// =============================

document.getElementById("loadMusicBtn")
.addEventListener("click", loadFolder);

async function loadFolder() {

    try {

        const directoryHandle =
            await window.showDirectoryPicker();

        songs = [];

        for await (const entry of directoryHandle.values()) {

            if (
                entry.kind === "file" &&
                entry.name.toLowerCase().endsWith(".mp3")
            ) {

                const file = await entry.getFile();

                songs.push({
                    name: file.name,
                    url: URL.createObjectURL(file)
                });
            }
        }

        renderPlaylist();

    } catch(error) {

        console.log(error);
    }
}

// =============================
// PLAYLIST
// =============================

function renderPlaylist() {

    playlistElement.innerHTML = "";

    songs.forEach((song,index)=>{

        const li = document.createElement("li");

        li.textContent = song.name;

        li.addEventListener("click",()=>{

            playSong(index);
        });

        playlistElement.appendChild(li);
    });
}

// =============================
// PLAY SONG
// =============================

function playSong(index){

    currentSongIndex = index;

    audioPlayer.src = songs[index].url;

    songTitle.textContent = songs[index].name;

    audioPlayer.play();

    document.getElementById("playBtn")
    .textContent = "⏸";

    updatePlayCount(
        songs[index].name
    );
}

// =============================
// PLAY / PAUSE
// =============================

document
.getElementById("playBtn")
.addEventListener(
    "click",
    ()=>{

        if(audioPlayer.paused){

            audioPlayer.play();

            document.getElementById("playBtn")
            .textContent = "⏸";

        }else{

            audioPlayer.pause();

            document.getElementById("playBtn")
            .textContent = "▶";

        }
    }
);

// =============================
// NEXT SONG
// =============================

document
.getElementById("nextBtn")
.addEventListener(
    "click",
    nextSong
);

function nextSong(){

    if(songs.length === 0) return;

    if(isShuffle){

        currentSongIndex =
        Math.floor(
            Math.random() * songs.length
        );

    }else{

        currentSongIndex++;

        if(
            currentSongIndex >= songs.length
        ){
            currentSongIndex = 0;
        }
    }

    playSong(currentSongIndex);
}

// =============================
// PREVIOUS SONG
// =============================

document
.getElementById("prevBtn")
.addEventListener(
    "click",
    ()=>{

        currentSongIndex--;

        if(currentSongIndex < 0){

            currentSongIndex =
            songs.length - 1;
        }

        playSong(currentSongIndex);
    }
);

// =============================
// AUTO PLAY NEXT SONG
// =============================

audioPlayer.addEventListener(
    "ended",
    nextSong
);

// =============================
// SHUFFLE
// =============================

document
.getElementById("shuffleBtn")
.addEventListener(
    "click",
    ()=>{

        isShuffle = !isShuffle;

        alert(
            "Shuffle " +
            (isShuffle ? "ON" : "OFF")
        );
    }
);

// =============================
// FAVORITES
// =============================

document
.getElementById("favBtn")
.addEventListener(
    "click",
    ()=>{

        const songName =
        songs[currentSongIndex]?.name;

        if(!songName) return;

        if(
            !favorites.includes(songName)
        ){

            favorites.push(songName);

            localStorage.setItem(
                "favorites",
                JSON.stringify(favorites)
            );

            alert("Added to Favorites");
        }
    }
);

// =============================
// MOST PLAYED
// =============================

function updatePlayCount(songName){

    if(!playCounts[songName]){

        playCounts[songName] = 0;
    }

    playCounts[songName]++;

    localStorage.setItem(
        "playCounts",
        JSON.stringify(playCounts)
    );
}

// Show favorites

document
.getElementById("favoritesBtn")
.addEventListener(
    "click",
    ()=>{

        const favSongs =
        songs.filter(song =>
            favorites.includes(song.name)
        );

        showCustomList(favSongs);
    }
);

// Show most played

document
.getElementById("mostPlayedBtn")
.addEventListener(
    "click",
    ()=>{

        const sortedSongs =
        [...songs].sort((a,b)=>
            (playCounts[b.name] || 0)
            -
            (playCounts[a.name] || 0)
        );

        showCustomList(sortedSongs);
    }
);

// Show all songs

document
.getElementById("allSongsBtn")
.addEventListener(
    "click",
    renderPlaylist
);

function showCustomList(list){

    playlistElement.innerHTML = "";

    list.forEach(song=>{

        const li =
        document.createElement("li");

        li.textContent =
            song.name;

        playlistElement
        .appendChild(li);

        li.addEventListener(
            "click",
            ()=>{

                const originalIndex =
                songs.findIndex(
                    s =>
                    s.name === song.name
                );

                playSong(
                    originalIndex
                );
            }
        );
    });
}

// =============================
// THEME SWITCHER
// =============================

document
.getElementById("themeBtn")
.addEventListener(
    "click",
    ()=>{

        const body =
        document.body;

        if(
            body.classList.contains(
                "dark-theme"
            )
        ){

            body
            .classList
            .remove("dark-theme");

            body
            .classList
            .add("light-theme");

        }else{

            body
            .classList
            .remove("light-theme");

            body
            .classList
            .add("dark-theme");
        }
    }
);