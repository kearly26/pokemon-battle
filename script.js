const form = document.getElementById("search-form");
const input1 = document.getElementById("pokemon1");
const input2 = document.getElementById("pokemon2");
const message = document.getElementById("message");
const count = document.getElementById("count");
const clear = document.getElementById("clear");
const log = document.getElementById("log");

function Count() {
    const total = log.children.length;
    count.textContent = total === 1? "1 battle" : `${total} battles`;
}

function totalStats(data) {
    let sum = 0;
    for(const statObj of data.stats) {
        sum += statObj.base_stat;
    }
    return sum;
}

function getTypes(data) {
    return data.types.map((t) => t.type.name).join(",");
}

function Message(text) {
    message.textContent = text;
}

function ClearMessage() {
    message.textContent = "";
}


function Card(data,stats,Winner) {
    const card = document.createElement("div");
    card.setAttribute("class","card");

    const img = document.createElement("img");
    img.setAttribute("src",data.sprites.front_default);
    img.setAttribute("alt", data.name);

    const heading = document.createElement('h2');
    heading.classList.add("pokemon-name");
    heading.textContent = data.name;
    if (Winner) {
        heading.style.color = "green";
    }
    
    const typesPara = document.createElement("p");
    typesPara.textContent = `Types: ${getTypes(data)}`;
    typesPara.classList.add("pokemon-details");

    const statsPara = document.createElement("p");
    statsPara.classList.add("pokemon-details");
    statsPara.textContent = `Stats: ${stats}`;

    card.appendChild(img);
    card.appendChild(heading);
    card.appendChild(typesPara);
    card.appendChild(statsPara);

    return card;
}

function Battle(data1,data2) {
    const total1 = totalStats(data1);
    const total2 = totalStats(data2);

    const player1 = total1 > total2;
    const player2 = total2 > total1;

    const battleCard = document.createElement("div");
    battleCard.classList.add("battle");

    const result = document.createElement("h2");
    result.classList.add("battle-result");

    if (player1) {
        result.textContent = `${data1.name} wins!`;
    } else if (player2) {
        result.textContent = `${data2.name} wins!`;
    } else{
        result.textContent = `It's a tie!`;
    }

    const fight = document.createElement("div");
    fight.classList.add("fight");
    fight.appendChild(Card(data1,total1,player1));
    fight.appendChild(Card(data2,total2,player2));

    const remove = document.createElement("button");
    remove.setAttribute("type", "button");
    remove.classList.add("remove");
    remove.textContent = "Remove";

    remove.addEventListener("click", function() {
        battleCard.remove();
        Count();
    })

    battleCard.appendChild(result);
    battleCard.appendChild(fight);
    battleCard.appendChild(remove);

    log.appendChild(battleCard);
    Count();
}

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name1 = input1.value.trim().toLowerCase();
    const name2 = input2.value.trim().toLowerCase();

    
    if (name1 === "" || name2 === "") {
        message.textContent = "Please enter a Pokemon";
        return;
    }

    if (name1 === name2) {
        message.textContent = "Enter two different Pokemon";
        return;
    }

    input1.value = "";
    input2.value = "";

    try {
        const [response1, response2] = await Promise.all([
            fetch(`https://pokeapi.co/api/v2/pokemon/${name1}`),
            fetch(`https://pokeapi.co/api/v2/pokemon/${name2}`)
        ]);
    

        if (!response1.ok && !response2.ok) {
            message.textContent = `${name1} and ${name2} is unavailable`;
            return;
        }

        if(!response1.ok) {
            message.textContent = `${name1} is unavailable`;
            return;
        }

        if(!response2.ok) {
            message.textContent = `${name2} is unavailable`;
            return;
        }

            const [data1, data2] = await Promise.all([response1.json(), response2.json()]);

            message.textContent = "";
            Battle(data1, data2);

        } catch (error) {
            message.textContent = "PokeAPI couldn't be reached"
        }
});

clear.addEventListener("click", function () {
    log.replaceChildren();
    message.textContent = "";
    Count();
});