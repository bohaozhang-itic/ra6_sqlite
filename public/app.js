

const form = document.getElementById("artist-form");
const loadButton = document.getElementById("load-btn");
const artistOutput = document.getElementById("artist-output");
const artistNameInput = document.getElementById("artist-name");

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // per defecte recarregaria la pagina així que evitem això.

  const name = artistNameInput.value.trim();
  if (!name) return;

  const res = await fetch("/api/AddArtist", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ data: name })
  });

  const message = await res.text();
  artistOutput.textContent = message;
  if (res.ok) {
    form.reset();
    populateDropdowns(); // Actualitzem els selects
  }
});

loadButton.addEventListener("click", async () => {
  let text = "artists";
  // Fem una petició HTTP al servidor (Express)
  const res = await fetch("/api/artists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: text })
  });

  const json = await res.json();
  artistOutput.textContent = JSON.stringify(json.result, null, 2);
});

// ===============================================
// NOVES FUN

// Funció per carregar els dropdowns des de la base de dades
async function populateDropdowns() {
  // Carreguem artistes per als select
  const resArt = await fetch("/api/artists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: "artists" })
  });
  const jsonArt = await resArt.json();

  const artistSelects = [
    document.getElementById("album-artist-select"),
    document.getElementById("song-artist-select")
  ];

  artistSelects.forEach(select => {
    select.innerHTML = '<option value="">-- Selecciona --</option>';
    if (jsonArt.result) {
      jsonArt.result.forEach(artist => {
        select.innerHTML += `<option value="${artist.id}">${artist.id} - ${artist.name}</option>`;
      });
    }
  });

  // Carreguem àlbums per al select de cançons
  const resAlb = await fetch("/api/artists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: "albums" })
  });
  const jsonAlb = await resAlb.json();

  const albumSelect = document.getElementById("song-album-select");
  albumSelect.innerHTML = '<option value="">-- Selecciona --</option>';
  if (jsonAlb.result) {
    jsonAlb.result.forEach(album => {
      albumSelect.innerHTML += `<option value="${album.id}">${album.id} - ${album.name}</option>`;
    });
  }
}
// Omplim els selects en carregar la pàgina
populateDropdowns();

// --- Modificar i Eliminar Artistes ---
document.getElementById("artist-modify-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("mod-artist-id").value;
  const name = document.getElementById("mod-artist-name").value;
  const res = await fetch("/api/ModifyArtist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, name })
  });
  artistOutput.textContent = await res.text();
  if (res.ok) populateDropdowns();
});

document.getElementById("artist-delete-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("del-artist-id").value;
  const res = await fetch("/api/DeleteArtist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id })
  });
  artistOutput.textContent = await res.text();
  if (res.ok) populateDropdowns();
});

document.getElementById("album-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const artist_id = document.getElementById("album-artist-select").value;
  const name = document.getElementById("album-name").value;
  const res = await fetch("/api/AddAlbum", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ artist_id, name })
  });
  document.getElementById("album-output").textContent = await res.text();
  if (res.ok) {
    document.getElementById("album-form").reset();
    populateDropdowns();
  }
});

document.getElementById("album-delete-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("del-album-id").value;
  const res = await fetch("/api/DeleteAlbum", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id })
  });
  document.getElementById("album-output").textContent = await res.text();
  if (res.ok) populateDropdowns();
});

document.getElementById("load-albums-btn").addEventListener("click", async () => {
  const res = await fetch("/api/artists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: "albums" })
  });
  const json = await res.json();
  document.getElementById("album-output").textContent = JSON.stringify(json.result, null, 2);
});

// --- Cançons ---
document.getElementById("song-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const album_id = document.getElementById("song-album-select").value;
  const name = document.getElementById("song-name").value;
  const res = await fetch("/api/AddSong", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ album_id, name })
  });
  document.getElementById("song-output").textContent = await res.text();
  if (res.ok) document.getElementById("song-form").reset();
});

document.getElementById("song-delete-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("del-song-id").value;
  const res = await fetch("/api/DeleteSong", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id })
  });
  document.getElementById("song-output").textContent = await res.text();
});

document.getElementById("load-songs-btn").addEventListener("click", async () => {
  const res = await fetch("/api/artists", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: "songs" })
  });
  const json = await res.json();
  document.getElementById("song-output").textContent = JSON.stringify(json.result, null, 2);
});
