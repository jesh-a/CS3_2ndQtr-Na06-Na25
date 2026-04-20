// plants in an object
const plantLibrary = {
    "strawberry": {
        name: "Strawberry",
        description: "Fruit and flower bearing plant, when grown produces a reddish, small fruit which is edible.",
        images: [
            "../seeds/strawberry-seed.png", 
            "../middle-stage/strawberry-seedling.png",
            "../plants/strawberry-plant.png"
        ]
    },
    "tomato": {
        name: "Tomato",
        description: "A vegetable or a fruit? A reddish, usually circular grown plant typically used as dressing in meals.",
        images: [
            "../seeds/tomato-seed.png", 
            "../middle-stage/tomato-seedling.png",
            "../plants/tomato-plant.png"
        ]
    },
    "sunflower": {
        name: "Sunflower",
        description: "A bright, slightly tall golden-yellow-rayed flower from the daisy family, typically symbolizing happiness.",
        images: [
            "../seeds/sunflower-seed.png", 
            "../middle-stage/sunflower-sprout.png",
            "../plants/sunflower.png"
        ]
    },
    "caladium": {
        name: "Caladium",
        description: "A green mixed with a hint of pink, overcoming the usual normalcy of leafy, green plants.",
        images: [
            "../seeds/caladium-seed.png", 
            "../middle-stage/caladium-seedling.png",
            "../plants/caladium-plant.png"
        ]
    },
};

// --- game system ---
let inventory = JSON.parse(localStorage.getItem('gardenInventory')) || {
    "strawberry": 3,
    "tomato": 3,
    "sunflower": 2,
    "caladium": 2
};

let gardenData = JSON.parse(localStorage.getItem('gardenData')) || []; 
let currentSelectedIndex = null;


function saveGame() {
    localStorage.setItem('gardenData', JSON.stringify(gardenData));
    localStorage.setItem('gardenInventory', JSON.stringify(inventory));
}

document.addEventListener('DOMContentLoaded', () => {
    initGrid();
});


function initGrid() {
    const container = document.getElementById('grid-container');
    const isNewGarden = gardenData.length === 0;

    for (let i = 0; i < 36; i++) {
      
        if (isNewGarden) {
            gardenData.push({ 
                id: i, 
                hasPlant: false, 
                plantType: null, 
                growthStage: 0,
            });
        }
        
        const cell = document.createElement('div');
        cell.classList.add('grid-item');
        cell.id = `slot-${i}`;
        cell.onclick = () => selectPlot(i);
        container.appendChild(cell);

       
        if (gardenData[i].hasPlant) {
            updateGridVisual(i);
        }
    }
}

// --- GARDEN ---
window.selectPlot = function(index) {
    currentSelectedIndex = index;
    const data = gardenData[index];
    
    document.querySelectorAll('.grid-item').forEach(el => el.classList.remove('selected'));
    document.getElementById(`slot-${index}`).classList.add('selected');
    document.getElementById('side-panel').style.visibility = "visible";

    if (data.hasPlant) {
        const info = plantLibrary[data.plantType];
        document.getElementById('panel-title').innerText = info.name;
        document.getElementById('panel-desc').innerText = info.description;
        
        const badge = document.getElementById('stage-badge');
        badge.style.display = "block";
        
        if (data.growthStage === 2) {
            badge.innerText = "Grown!";
            badge.style.background = "#e67e22";
        } else {
            badge.innerText = "Growing...";
            badge.style.background = "#2ecc71";
        }

        document.getElementById('plant-actions').style.display = "block";
        document.getElementById('inventory-list').style.display = "none";

    } else {
        document.getElementById('panel-title').innerText = "Empty Plot";
        document.getElementById('panel-desc').innerText = "Select a seed.";
        document.getElementById('stage-badge').style.display = "none";
        document.getElementById('plant-actions').style.display = "none";
        document.getElementById('inventory-list').style.display = "block";

        const invContainer = document.getElementById('inventory-buttons');
        invContainer.innerHTML = "";
        for (const [key, count] of Object.entries(inventory)) {
            if (!plantLibrary[key]) continue; 
            
            const btn = document.createElement('button');
            btn.classList.add('seed-btn');
            btn.innerHTML = `<span>${plantLibrary[key].name}</span> <span>x${count}</span>`;
            
            if (count > 0) btn.onclick = () => plantSeed(key);
            else btn.disabled = true;
            
            invContainer.appendChild(btn);
        }
    }
};

window.plantSeed = function(type) {
    if (inventory[type] > 0) {
        inventory[type]--;
        gardenData[currentSelectedIndex].hasPlant = true;
        gardenData[currentSelectedIndex].plantType = type;
        gardenData[currentSelectedIndex].growthStage = 0;
        
        saveGame();
        updateGridVisual(currentSelectedIndex);
        selectPlot(currentSelectedIndex);
    }
};

window.growPlant = function() {
    const data = gardenData[currentSelectedIndex];
    if (data.growthStage < 2) {
        data.growthStage++;
        saveGame(); // Save progress
        updateGridVisual(currentSelectedIndex);
        selectPlot(currentSelectedIndex);
    } else {
        alert("Fully grown!");
    }
};

window.removePlant = function() {
    gardenData[currentSelectedIndex].hasPlant = false;
    gardenData[currentSelectedIndex].plantType = null;
    gardenData[currentSelectedIndex].growthStage = 0;

    saveGame(); 

    const cell = document.getElementById(`slot-${currentSelectedIndex}`);
    cell.innerHTML = "";
    cell.className = "grid-item selected"; 
    
    selectPlot(currentSelectedIndex);
};

function updateGridVisual(index) {
    const data = gardenData[index];
    const cell = document.getElementById(`slot-${index}`);
    const lib = plantLibrary[data.plantType];
    
    cell.classList.add('planted');
    cell.innerHTML = `<img src="${lib.images[data.growthStage]}" alt="plant">`;
}
