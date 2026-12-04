
const notesForm = document.getElementById("notes-form");
const noteTitle = document.getElementById("note-title");
const noteContent = document.getElementById("note-content");
const notesList = document.getElementById("notes-list");

// Load saved notes
function loadNotes() {
    try {
        const saved = JSON.parse(localStorage.getItem("studyNotes"));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

let notes = loadNotes();

// Save notes
function saveNotes() {
    localStorage.setItem("studyNotes", JSON.stringify(notes));
}

// Add a note
notesForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = noteTitle.value.trim();
    const content = noteContent.value.trim();

    if (!title || !content) return;

    notes.push({
        id: Date.now() + Math.random(),
        title: title,
        content: content
    });

    saveNotes();
    displayNotes();

    notesForm.reset();

});

// Display notes
function displayNotes() {

    notesList.innerHTML = "";

    if (notes.length === 0) {
        notesList.innerHTML =
            '<p class="empty">No notes saved yet.</p>';
        return;
    }

    notes.slice().reverse().forEach(note => {

        const item = document.createElement("div");
        item.className = "note-item";

        const title = document.createElement("h3");
        title.textContent = note.title;

        const content = document.createElement("p");
        content.textContent = note.content;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn note-delete";
        deleteButton.textContent = "Delete Note";

        deleteButton.addEventListener("click", function() {

            notes = notes.filter(n => n.id !== note.id);

            saveNotes();
            displayNotes();

        });

        item.appendChild(title);
        item.appendChild(content);
        item.appendChild(deleteButton);

        notesList.appendChild(item);

    });

}

// Initialize
displayNotes();
