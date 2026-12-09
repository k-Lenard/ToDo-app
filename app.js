const firebaseConfig = {
    apiKey: "AIzaSyBudZwKY6svK_mCEsJNvuN97h4sO2SJi0Y",
    authDomain: "todo-app-427c3.firebaseapp.com",
    databaseURL: "https://todo-app-427c3-default-rtdb.firebaseio.com/",
    projectId: "todo-app-427c3",
    storageBucket: "todo-app-427c3.firebasestorage.app",
    messagingSenderId: "827123481971",
    appId: "1:827123481971:web:48057ed683981fac635906",
    measurementId: "G-K5JV72QJRM"
  };

firebase.initializeApp(firebaseConfig);

const db = firebase.database();
const todosRef = db.ref("todos");

const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const error = document.getElementById("error");

todoForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const text = todoInput.value.trim();

    if (text === "") {
        error.textContent = "Írj be egy feladatot!";
        return;
    }

    error.textContent = "";

    try {
        await todosRef.push({
            text: text,
            done: false
        });

        todoInput.value = "";
    } catch (hiba) {
        error.textContent = "Hiba történt a mentés közben.";
        console.log(hiba);
    }
});

function renderTodos(snapshot) {
    todoList.innerHTML = "";

    if (!snapshot.exists()) {
        todoList.textContent = "Még nincs teendő.";
        return;
    }

    snapshot.forEach(function(child) {
        const todo = child.val();
        const key = child.key;

        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = todo.done;

        checkbox.addEventListener("change", async function() {
            try {
                await todosRef.child(key).update({
                    done: checkbox.checked
                });
            } catch (hiba) {
                error.textContent = "Nem sikerült módosítani az állapotot.";
                console.log(hiba);
            }
        });

        const span = document.createElement("span");
        span.textContent = todo.text;

        if (todo.done) {
            span.classList.add("completed");
        }

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Törlés";

        deleteButton.addEventListener("click", async function() {
            try {
                await todosRef.child(key).remove();
            } catch (hiba) {
                error.textContent = "Nem sikerült törölni a feladatot.";
                console.log(hiba);
            }
        });

        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(deleteButton);

        todoList.appendChild(li);
    });
}

todosRef.on("value", renderTodos);
