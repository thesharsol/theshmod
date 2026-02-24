# theshmod

A JavaScript library for creating and visualizing **UML diagrams** and **genealogical graphs** on HTML5 Canvas.

Zero dependencies. Pure ES6 modules.

## Features

- **UML Class Diagrams** — classes with attributes, methods and visibility modifiers
- **UML Actors** — stick figure representations for use case diagrams
- **Use Cases (Ellipse)** — ellipse-shaped elements with labels
- **Binary Links** — connections between objects with cardinality support
- **Free Shapes** — named circles and squares for state diagrams or custom notations
- **Genealogical Trees** — automatic layout and rendering of family trees
- **Interactive Canvas** — drag objects, select elements, build links between objects
- **Internationalization** — English and French out of the box

## Installation

```bash
npm install theshmod
```

## Quick Start

```html
<canvas id="myCanvas" width="800" height="600"></canvas>

<script type="module">
  import { jsmSpace, initDrawer, JdClass } from "theshmod";

  const drawer = initDrawer(document.getElementById("myCanvas"));

  jsmSpace.addProject({ name: "my-project", type: "uml" });
  jsmSpace.selectedProject.addModel({ name: "my-model", type: "uml" });

  const cls = new JdClass();
  cls.configuration.position.x = 50;
  cls.configuration.position.y = 50;
  cls.configuration.fillColor = "#efefef";
  cls.init({
    name: "Person",
    type: "class",
    attributes: {
      name: { name: "name", type: "string", value: "", visibility: "public" },
      age:  { name: "age",  type: "int",    value: "0", visibility: "private" },
    },
    methods: {
      greet: {
        name: "greet",
        type: "void",
        value: "",
        visibility: "public",
        params: {
          msg: { name: "msg", type: "string", value: "" },
        },
      },
    },
  });
</script>
```

---

## Architecture

### Class Diagram

![Architecture](architecture.png)

### Project Structure

```
theshmod/
├── index.js                          # Entry point — re-exports the public API
├── package.json
└── backbone/
    ├── config/
    │   └── config.js                 # Global configuration (language)
    ├── helpers/
    │   └── helper.js                 # Utility functions
    ├── language/
    │   ├── lang.js                   # Language manager (setLanguage / getLang)
    │   ├── en.js                     # English translations
    │   └── fr.js                     # French translations
    └── structures/
        ├── default/                  # Core data model
        │   ├── base.js               # Base (abstract)
        │   ├── afterbase.js          # AfterBase (abstract) — collection container
        │   ├── property.js           # Property — typed metadata
        │   ├── jsmObject.js          # jsmObject — base for all model objects
        │   ├── link.js               # Link — relationship between objects
        │   ├── workspace.js          # Workspace + jsmSpace singleton
        │   ├── project.js            # Project
        │   └── model.js              # Model
        ├── objects/                   # Domain object definitions
        │   ├── uml/
        │   │   ├── class.js          # JsmClass
        │   │   ├── actor.js          # JsmActor
        │   │   ├── ellipse.js        # JsmEllipse
        │   │   └── binaryLink.js     # jsmBinaryLink
        │   └── freeShapes/
        │       ├── nameCircle.js     # jsmNamedCircle
        │       └── namedSquare.js    # jsmNamedSquare
        ├── drawer/                   # Canvas rendering engine
        │   ├── drawer.js             # Drawer class + initDrawer()
        │   ├── default/
        │   │   └── d_object.js       # D_object (abstract) — base for drawables
        │   └── components/
        │       ├── jd_class.js       # JdClass
        │       ├── jd_actor.js       # JdActor
        │       ├── jd_ellipse.js     # JdEllipse
        │       ├── jd_binary_link.js # Jd_Binary_Link
        │       ├── jd_top_binary_link.js # Jd_Top_Binary_Link
        │       ├── jd_namedCircle.js # JdNamedCircle
        │       └── jd_namedSquare.js # JdNamedSquare
        └── graph/
            └── genograph.js          # Genograph — genealogical tree renderer
```

### Class Hierarchy

The library has two parallel hierarchies: **data model** and **rendering**.

```
DATA MODEL                              RENDERING

Base (abstract)                         D_object (abstract)
├── AfterBase (abstract)                ├── JdClass
│   ├── Workspace                       ├── JdActor
│   ├── Project                         ├── JdEllipse
│   └── Model                           ├── Jd_Binary_Link
├── Property                            │   └── Jd_Top_Binary_Link
├── jsmObject                           ├── JdNamedCircle
│   ├── JsmClass                        └── JdNamedSquare
│   ├── JsmActor
│   ├── JsmEllipse                      Drawer (standalone)
│   ├── jsmNamedCircle                  Genograph (extends Base)
│   └── jsmNamedSquare
└── Link
    └── jsmBinaryLink
```

**Pattern:** Each drawable component (`Jd*`) has a corresponding data model class (`Jsm*`). When you call `jdComponent.init(structure)`, the component creates the data model internally and renders it on the canvas.

### Dependency Graph

```
helper.js ─────────────────┐
lang.js ──────────────────┐│
                          ││
base.js ←─────────────── ││── (used by most classes)
  ↑                       ││
afterbase.js              ││
  ↑        ↑       ↑      ││
workspace  project model  ││
  ↑                       ││
  │   jsmObject ←─────────┘│
  │     ↑   ↑   ↑          │
  │   Jsm* Link freeShapes │
  │                        │
drawer.js ←── d_object.js ←┘
                ↑
            Jd* components
```

### Data Flow

```
1. User creates workspace structure:
   jsmSpace → Project → Model → (stores objects)

2. User creates a drawable component:
   new JdClass() → configures position/style → calls init(structure)

3. init() internally:
   creates JsmClass data object → adds to Model → draws on Canvas via Drawer

4. User interaction:
   Canvas events → Drawer.identify_element() → drag / select / link
```

---

## API Reference

### Initialization

#### `initDrawer(canvasElement)`

Initializes the drawing engine on a `<canvas>` DOM element. **Must be called before creating any drawable object.**

```js
import { initDrawer } from "theshmod";

const drawer = initDrawer(document.getElementById("myCanvas"));
```

Returns a `Drawer` instance.

#### `setLanguage(code)`

Sets the language for error messages and labels.

| Code | Language |
|------|----------|
| `"en"` | English (default) |
| `"fr"` | French |

```js
import { setLanguage } from "theshmod";
setLanguage("fr");
```

---

### Workspace Structure

The library organizes data in a hierarchy: **Workspace > Project > Model > Objects**.

You must create at least one Project and one Model before drawing.

```js
import { jsmSpace } from "theshmod";

jsmSpace.addProject({ name: "my-project", type: "uml" });
jsmSpace.selectedProject.addModel({ name: "my-model", type: "uml" });
```

#### `Workspace` / `jsmSpace`

| Method / Property | Description |
|---|---|
| `addProject({ name, type })` | Create and select a project |
| `selectedProject` | Get the currently selected `Project` |
| `projects` | Array of all projects |

#### `Project`

| Method / Property | Description |
|---|---|
| `addModel({ name, type })` | Create and select a model |
| `selectedModel` | Get the currently selected `Model` |
| `models` | Array of all models |

#### `Model`

| Method / Property | Description |
|---|---|
| `addObject(object)` | Add an object to the model |
| `selectedObject` | Get the currently selected object |
| `objects` | Array of all objects in this model |
| `selectedObjectIndex` | Index of the selected object |

All three inherit from `AfterBase` which provides:

| Method / Property | Description |
|---|---|
| `elements` | The internal collection |
| `getElement(index)` | Get element by index |
| `selectedElement` | Currently selected element |
| `selectedElementIndex` | Index of selection |

---

### Drawable Components

All drawable components extend `D_object` and share a common configuration object:

#### Common Configuration

```js
component.configuration = {
  padding:     { left: 20, right: 20, top: 5, bottom: 5 },
  lineHeight:  0,           // Computed
  width:       0,           // Computed
  height:      0,           // Computed
  rotation:    0,
  ray:         { x: 0, y: 0 },         // For circles/ellipses
  angle:       { start: 0, end: 2 * Math.PI },
  position:    { x: 0, y: 0 },         // Canvas coordinates
  fontSize:    14,
  fontFamily:  "verdana",
  textColor:   "black",
  borderColor: "silver",
  fillColor:   "#ffff99",
  borderWidth: 1,
};
```

#### Common Methods (inherited from `D_object`)

| Method / Property | Description |
|---|---|
| `configuration` | Get/set the configuration object |
| `objectReference` | Index of the linked data object in the model |
| `lineHeigth` | Computed: `fontSize + padding.top + padding.bottom` |
| `selectedModel` | Shortcut to `jsmSpace.selectedProject.selectedModel` |
| `selectedObject` | Shortcut to `selectedModel.selectedObject` |
| `drawer` | Reference to the `Drawer` instance |
| `configure(config)` | Merge a partial config into the current one |
| `setup()` | Apply font, fill color, border to the canvas context |
| `redraw()` | Re-render the component from its stored data |
| `drawAndSave(action, params)` | Execute a canvas action via the Drawer |

---

#### `JdClass` — UML Class

Draws a UML class box with three sections: name, attributes, methods.

```js
import { JdClass } from "theshmod";

const cls = new JdClass();
cls.configuration.position.x = 50;
cls.configuration.position.y = 50;
cls.configuration.fillColor = "#efefef";
cls.init({
  name: "ClassName",
  type: "class",
  attributes: {
    fieldName: {
      name: "fieldName",
      type: "string",
      value: "",
      visibility: "public",
    },
  },
  methods: {
    methodName: {
      name: "methodName",
      type: "void",
      value: "",
      visibility: "private",
      params: {
        paramName: { name: "paramName", type: "string", value: "" },
      },
    },
  },
});
```

**Visibility symbols:**

| Value | Symbol | Example output |
|---|---|---|
| `"public"` | `+` | `+ name : string` |
| `"private"` | `-` | `- age : int` |
| `"protected"` | `#` | `# data : object` |
| `"package"` | `~` | `~ count : int` |

**Methods are formatted as:** `visibility name(params) : returnType`

**Specific methods:**

| Method | Description |
|---|---|
| `init(structure, redraw?)` | Initialize and draw from a structure object |
| `attributes` | Get attributes from the underlying data model |
| `methods` | Get methods from the underlying data model |
| `defineWidth()` | Compute width based on longest text |
| `header()` | Draw the class name section |
| `body()` | Draw the attributes section |
| `footer()` | Draw the methods section |

---

#### `JdActor` — UML Actor

Draws a stick figure with a label below.

```js
import { JdActor } from "theshmod";

const actor = new JdActor();
actor.configuration.position.x = 200;
actor.configuration.position.y = 50;
actor.init({ name: "User", type: "actor" });
```

| Method | Description |
|---|---|
| `init(structure, redraw?)` | Initialize and draw |
| `configureActor()` | Compute dimensions for the stick figure |
| `drawActorAndText()` | Render the actor on canvas |

---

#### `JdEllipse` — Use Case

Draws an ellipse with centered text inside.

```js
import { JdEllipse } from "theshmod";

const uc = new JdEllipse();
uc.configuration.position.x = 300;
uc.configuration.position.y = 100;
uc.configuration.fontSize = 16;
uc.init({ name: "Login", type: "usecase" });
```

| Method | Description |
|---|---|
| `init(structure, redraw?)` | Initialize and draw |
| `configureEllipse()` | Compute ellipse radii from text width |
| `drawEllipseAndText()` | Render ellipse + text on canvas |

---

#### `JdNamedCircle` — Named Circle

A circle with a centered label. Useful for state diagrams.

```js
import { JdNamedCircle } from "theshmod";

const circle = new JdNamedCircle();
circle.configuration.position.x = 100;
circle.configuration.position.y = 100;
circle.configuration.ray.x = 25;   // horizontal radius
circle.configuration.ray.y = 25;   // vertical radius
circle.init({ name: "S0", type: "state" });
```

---

#### `JdNamedSquare` — Named Square

A square with a centered label.

```js
import { JdNamedSquare } from "theshmod";

const square = new JdNamedSquare();
square.configuration.position.x = 200;
square.configuration.position.y = 100;
square.configuration.ray.x = 30;
square.configuration.ray.y = 30;
square.configuration.textColor = "white";
square.init({ name: "S1", type: "state" });
```

---

#### `Jd_Binary_Link` — Binary Link

Draws a horizontal connection between two objects on the canvas.

```js
import { Jd_Binary_Link } from "theshmod";

const link = new Jd_Binary_Link();
link.init({
  name: "inherits",
  type: "link",
  connectedObjects: [
    { objectId: 0 },
    { objectId: 1 },
  ],
});
```

The link draws a line from the **right edge** of object[0] to the **left edge** of object[1].

#### `Jd_Top_Binary_Link` — Top Binary Link

Extends `Jd_Binary_Link`. Draws vertical lines going **up** from each object, then a horizontal line connecting them at the top. Used for parent-child relationships in genealogical trees.

---

### Drawer

The `Drawer` manages the canvas element, handles mouse interactions, and provides drawing primitives.

```js
import { drawer, initDrawer } from "theshmod";

const d = initDrawer(document.getElementById("canvas"));
```

#### Properties

| Property | Type | Description |
|---|---|---|
| `canvas` | `HTMLCanvasElement` | The canvas DOM element |
| `ctx` | `CanvasRenderingContext2D` | The 2D rendering context |
| `objects` | `Array<D_object>` | All drawable objects on the canvas |
| `editable` | `boolean` | Whether the canvas is in edit mode |
| `linkBuilder` | `Array<int>` | Object indices selected for linking |
| `linkBuilderState` | `boolean` | Whether link building mode is active |
| `distances` | `{ x, y }` | Current drag offset |

#### Methods

| Method | Description |
|---|---|
| `enableLinkBuilder()` | Enter link building mode |
| `disableLinkBuilder()` | Exit link building mode |
| `isLinkBuilderEnabled()` | Check if link builder is active |
| `resetLinkBuilder()` | Clear the link builder selection |
| `addObjectToLinkBuilder(index)` | Add object by index to link builder |
| `identify_element(event)` | Hit test: returns `{ state, selected, index }` |
| `textWidth(text)` | Measure text width in current font |
| `drawAndSave(action, params, output?)` | Execute a canvas drawing action |

#### Mouse Interactions (automatic)

| Event | Behavior |
|---|---|
| `mousemove` | Cursor changes to "move" on hover. Drag if mousedown. |
| `mousedown` | Select object under cursor |
| `mouseup` | Deselect object, stop dragging |
| `click` | In link builder mode: add object to link builder |

#### Custom Canvas Events

| Event | Fired when |
|---|---|
| `binaryLinkPossible` | 2 objects selected in link builder mode |
| `linkedObjectAdded` | 1 object added to link builder |

```js
drawer.canvas.addEventListener("binaryLinkPossible", () => {
  console.log("Ready to link:", drawer.linkBuilder);
});
```

#### Drawing Actions (`drawAndSave`)

The `drawAndSave(action, params)` method maps short aliases to Canvas 2D API calls:

| Alias | Canvas API | Parameters |
|---|---|---|
| `"mt"` | `moveTo` | `{ x, y }` |
| `"lt"` | `lineTo` | `{ x, y }` |
| `"fr"` | `fillRect` | `{ x, y, w, h }` |
| `"sr"` | `strokeRect` | `{ x, y, w, h }` |
| `"rect"` | `rect` | `{ x, y, w, h }` |
| `"ft"` | `fillText` | `{ t, x, y, color? }` |
| `"elps"` | `ellipse` | `{ x, y, rx, ry, rot, as, ae }` |
| `"cfs"` | set `font` | `{ fs }` (e.g. `"14px verdana"`) |
| `"cfst"` | set `fillStyle` | `{ color }` |
| `"fst"` | set `fillStyle` | `{ color }` |
| `"sst"` | set `strokeStyle` | `{ color }` |
| `"lw"` | set `lineWidth` | `{ w }` |
| `"bct"` | `bezierCurveTo` | `{ x1, y1, x2, y2, f1, f2 }` |
| `"bgpt"` | `beginPath` | — |
| `"close"` | `closePath` | — |
| `"fas"` | `fill` + `stroke` | — |
| `"fl"` | `fill` | — |
| `"stk"` | `stroke` | — |

---

### Genealogical Graphs

#### `Genograph`

Renders a family tree with automatic sorting and layout.

```js
import { Genograph } from "theshmod";

const family = new Genograph({ name: "family", type: "genealogy" });

family.tree = [
  { id: 0, n: "Ivan",   s: "m", f: 2, m: 3 },
  { id: 2, n: "Pater",  s: "m" },
  { id: 3, n: "Mater",  s: "f", h: 2 },
  { id: 4, n: "Gilles", s: "m", f: 2, m: 3 },
  { id: 5, n: "Ilda",   s: "f", f: 4 },
  { id: 6, n: "Steph",  s: "f", h: 4 },
];

family.sort();       // Organize into generational levels
family.configure();  // Compute layout dimensions
family.draw();       // Render on canvas
```

#### Tree Node Format

| Property | Type | Required | Description |
|---|---|---|---|
| `id` | `number` | yes | Unique identifier |
| `n` | `string` | yes | Display name |
| `s` | `string` | yes | Sex: `"m"` (male → square) or `"f"` (female → circle) |
| `f` | `number` | no | Father's `id` |
| `m` | `number` | no | Mother's `id` |
| `h` | `number` | no | Husband's `id` (for females) |

#### How it works

1. **`sort()`** — Recursively organizes the flat array into a 2D array of generational levels. Root members (no parents) are placed at level 0, their children at level 1, etc. Couples are grouped as pairs.

2. **`configure()`** — Calculates the total width and height of the tree based on member count and spacing (`configuration.space = 50`).

3. **`draw()`** — Iterates through each level, calls `drawMember()` for each person (renders `JdNamedCircle` for females, `JdNamedSquare` for males), then `drawLinks()` to connect parents and children.

#### Genograph Methods

| Method | Description |
|---|---|
| `sort()` | Sort the flat tree into generational levels |
| `configure()` | Compute layout width/height |
| `draw()` | Render the entire tree on canvas |
| `drawMember(member, position)` | Draw a single member at `{ x, y }` |
| `drawLinks()` | Draw relationship lines between members |
| `getFromId(data, id)` | Find a member by `id` in the tree |
| `objectReference(id)` | Get the drawer object index for a member |

#### Link Types

- **`Jd_Binary_Link`** — Horizontal line between siblings or spouses
- **`Jd_Top_Binary_Link`** — Vertical-then-horizontal connector for parent-child relationships

---

### Data Model Classes

These represent the underlying data structures, without rendering. They are created internally by the `Jd*` components, but you can also use them directly.

#### `jsmObject`

Base class for all model objects. Manages a dictionary of `Property` objects.

| Method | Description |
|---|---|
| `properties` | Get all properties |
| `property = { name, type, value }` | Add a property |
| `addProperty(obj, list?)` | Add property to a specific list |
| `getProperty(name, obj?)` | Get a property by name |
| `getPropertyValue(name, obj?)` | Get a property's value |
| `hasProperty(name, obj?)` | Check if a property exists |

#### `JsmClass`

Extends `jsmObject`. Adds `attributes`, `methods`, and `visibility`.

| Property | Description |
|---|---|
| `attributes` | Get the attributes dictionary |
| `methods` | Get the methods dictionary |
| `visibility` | Get/set the class visibility |
| `getAttribute(name)` | Get a specific attribute |
| `getMethod(name)` | Get a specific method |

#### `Link`

Extends `jsmObject`. Represents a relationship between objects.

| Property / Method | Description |
|---|---|
| `connectedObjects` | Dictionary of connected object IDs |
| `connectedObject = id` | Add a connected object |
| `getConnectedObject(key)` | Get connected object info by key |
| `cardinalities` | Get all cardinalities |
| `getCardinality(key)` | Get cardinality for a specific object |
| `cardinality = { id, cardinality }` | Set cardinality for an object |

#### `Property`

Extends `Base`. A typed property with metadata.

| Property | Description |
|---|---|
| `name` | Property name (inherited from Base) |
| `type` | Property type (inherited from Base) |
| `value` | Property value |
| `visibility` | `"public"` / `"private"` / `"protected"` / `"package"` |
| `params` | Array of sub-parameters |

---

### Helper Functions

Exported from `backbone/helpers/helper.js` (used internally, available if needed):

| Function | Description |
|---|---|
| `hasOwnProperty(obj, prop)` | Check if object has property |
| `hasOwnProperties(obj, props[])` | Check if object has all listed properties |
| `hasIndex(array, index)` | Check if array has index |
| `isArray(v)` | Type check |
| `isNull(v)` | Type check |
| `isEmpty(v)` | Type check |
| `isInt(v)` | Type check |
| `isString(v)` | Type check |
| `isObject(v)` | Type check |
| `isBoolean(v)` | Type check |
| `spaceWords(words[], spaces)` | Join words with N spaces |
| `spaces(n)` | Generate N spaces |
| `indexOf(obj, needle)` | Find index of value |
| `inArray(array, needle)` | Check if value is in array |

---

### Language System

#### Translation Keys

| Key | EN | FR |
|---|---|---|
| `labels.integer` | integer | entier |
| `labels.object` | object | objet |
| `labels.float` | float | flottant |
| `labels.string` | string | chaine de caractères |
| `labels.array` | array | tableau |
| `errors.typeError` | type error. the parameter need to be | erreur de type. le paramètre doit être |
| `errors.abstractError` | Abstract class can't be instantiated directly | une classe abstraite ne peut pas être instanciée directement |
| `errors.missProperty` | miss property | propriété manquante |
| `errors.indexNotExist` | undefine index | index non défini |

---

## Full Example

```html
<!doctype html>
<html>
<head>
  <title>theshmod demo</title>
</head>
<body>
  <canvas id="canvas" width="800" height="500"></canvas>
  <script type="module">
    import {
      jsmSpace,
      initDrawer,
      setLanguage,
      JdClass,
      JdActor,
      JdEllipse,
      JdNamedCircle,
      Genograph,
    } from "theshmod";

    setLanguage("en");
    const drawer = initDrawer(document.getElementById("canvas"));

    jsmSpace.addProject({ name: "demo", type: "uml" });
    jsmSpace.selectedProject.addModel({ name: "model", type: "uml" });

    // UML Class
    const person = new JdClass();
    person.configuration.position.x = 20;
    person.configuration.position.y = 20;
    person.configuration.fillColor = "#e8f5e9";
    person.init({
      name: "Person",
      type: "class",
      attributes: {
        name: { name: "name", type: "string", value: "", visibility: "public" },
        age:  { name: "age",  type: "int",    value: "0", visibility: "private" },
      },
      methods: {
        speak: {
          name: "speak",
          type: "void",
          value: "",
          visibility: "public",
          params: {},
        },
      },
    });

    // Actor
    const user = new JdActor();
    user.configuration.position.x = 300;
    user.configuration.position.y = 20;
    user.init({ name: "User", type: "actor" });

    // Use Case
    const login = new JdEllipse();
    login.configuration.position.x = 450;
    login.configuration.position.y = 50;
    login.init({ name: "Login", type: "usecase" });

    // Genealogical Tree
    const family = new Genograph({ name: "family", type: "genealogy" });
    family.tree = [
      { id: 0, n: "Ivan",   s: "m", f: 2, m: 3 },
      { id: 2, n: "Pater",  s: "m" },
      { id: 3, n: "Mater",  s: "f", h: 2 },
      { id: 4, n: "Gilles", s: "m", f: 2, m: 3 },
      { id: 5, n: "Ilda",   s: "f", f: 4 },
    ];
    family.sort();
    family.configure();
    family.draw();

    // All objects are draggable on the canvas
  </script>
</body>
</html>
```

## Browser Support

HTML5 Canvas API + ES6 modules. Works in all modern browsers:

- Chrome / Edge 61+
- Firefox 60+
- Safari 11+

## License

ISC

## Author

BEBE EPEE Ivan Sampi
