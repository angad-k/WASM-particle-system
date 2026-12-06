let initialize_particle_system = Module.cwrap("initialize_particle_system", null, ["number", "number", "number", "number", "number"]);
let update_particle_system = Module.cwrap("update_particle_system", null, ["number", "number", "number"]);
let n;
let colors_array, positions_array;
let loop_paused = false;
let loop_initialized = false;
const start = async () => {
    
    n = Number(document.getElementById("n").value);
    let force_multiplier = Number(document.getElementById("f").value);
    let max_speed = Number(document.getElementById("max_speed").value);

    console.log("n", n);
    console.log("force_multiplier", force_multiplier);
    console.log("max_speed", max_speed);

    var colors_ptr = Module._malloc(4*n*3);
    var positions_ptr = Module._malloc(4*n*2);
    colors_array = new Float32Array(Module.HEAP32.buffer, colors_ptr, n*3);
    positions_array = new Float32Array(Module.HEAP32.buffer, positions_ptr, n*2);

    loop_paused = true;
    await initialize_particle_system(n, colors_array.byteOffset, positions_array.byteOffset, force_multiplier, max_speed);
    addParticles();
}

const showArrays = () => {
    console.log(colors_array);
    console.log(positions_array);
}

var mousePos;
document.onmousemove = handleMouseMove;
function handleMouseMove(event) {
    var dot, eventDoc, doc, body, pageX, pageY;

    event = event || window.event; 
    if (event.pageX == null && event.clientX != null) {
        eventDoc = (event.target && event.target.ownerDocument) || document;
        doc = eventDoc.documentElement;
        body = eventDoc.body;

        event.pageX = event.clientX +
          (doc && doc.scrollLeft || body && body.scrollLeft || 0) -
          (doc && doc.clientLeft || body && body.clientLeft || 0);
        event.pageY = event.clientY +
          (doc && doc.scrollTop  || body && body.scrollTop  || 0) -
          (doc && doc.clientTop  || body && body.clientTop  || 0 );
    }

    mousePos = {
        x: event.pageX,
        y: event.pageY
    };
}

const addParticles = () => {
    let particles = document.getElementsByClassName("particles")
    Array.from(particles).map((val) => {
        val.remove();
    })
    Array.from(Array(n).keys()).map((index)=>{
        const r = colors_array[index*3];
        const g = colors_array[index*3 + 1];
        const b = colors_array[index*3 + 2];
        const div = document.createElement("div");
        div.id = "particle_"+index.toString();
        div.className = "particles";
        div.style.borderRadius = "50%";
        div.style.backgroundColor = "rgb(" + r.toString() + ", " + g.toString() + ", " + b.toString() + ")";
        div.style.position = "absolute";
        div.style.height = "5px";
        div.style.width = "5px";
        div.style.left = positions_array[index*2];
        div.style.top = positions_array[index*2 + 1];
        document.body.appendChild(div);
    })
    loop_paused = false;
    if(!loop_initialized)
    {
        console.log("loop initialized");
        loop_initialized = true
        updateParticles(0)
    }
}

const updateParticles = async (delta) => {
    // console.log("delta", delta);
    // console.log(mousePos?.x, mousePos?.y)
    if(mousePos && !loop_paused)
    {
        await update_particle_system(mousePos.x, mousePos.y, delta);
        Array.from(Array(n).keys()).map((index)=>{
            const div = document.getElementById("particle_"+index.toString());
            const r = colors_array[index*3];
            const g = colors_array[index*3 + 1];
            const b = colors_array[index*3 + 2];
            div.style.backgroundColor = "rgb(" + r.toString() + ", " + g.toString() + ", " + b.toString() + ")";
            div.style.left = positions_array[index*2];
            div.style.top = positions_array[index*2 + 1];
        })
    }
    

    requestAnimationFrame(updateParticles)
}

// Start on load with the values already in the inputs. Until a mouse or finger
// moves, the particles chase a point drawing a slow figure eight round the centre.
let pointerSeen = false;
const idleTarget = (time) => {
    if (pointerSeen) return;
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2, r = Math.min(cx, cy) * 0.6;
    mousePos = { x: cx + r * Math.sin(time / 1400), y: cy + r * 0.5 * Math.sin(time / 700) };
    requestAnimationFrame(idleTarget);
}
const startOnLoad = () => {
    requestAnimationFrame(idleTarget);
    start();
}
Module.onRuntimeInitialized = () => {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startOnLoad);
    else startOnLoad();
}
document.onmousemove = (event) => {
    pointerSeen = true;
    handleMouseMove(event);
}
const handleTouch = (event) => {
    const touch = event.touches[0];
    if (!touch) return;
    pointerSeen = true;
    mousePos = { x: touch.pageX, y: touch.pageY };
}
document.addEventListener("touchstart", handleTouch, { passive: true });
document.addEventListener("touchmove", handleTouch, { passive: true });