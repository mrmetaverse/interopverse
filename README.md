# interopverse

**Live:** [interopverse (Vercel)](https://interopverse-4zhg4bci0-jesse-altons-projects.vercel.app)

A low-poly demo for the **OMI (Open Metaverse Interoperability)** GLTF extensions working group. It explores a draft protocol for **connectable metaverse property**: villages, plots, and portals that can be defined once and connected across platforms.

## What we were working on

- **Draft protocol** (`OMI_connectable_plot`): metadata for each plot so different engines and platforms can lay them out and connect them. Defines **connectibits** (which faces are connectable), **axis convention** (Y_UP / Z_UP, etc.), **size**, and **voxelBased**.
- **Village view**: 3D low-poly buildings you can drag, with connection lines when two connectible faces touch. Blender-style controls (orbit, pan, zoom, WASD).
- **Graph view**: Force-directed node–link view of the same plots (nodes) and protocol connections (links), via [r3f-forcegraph](https://github.com/vasturiano/r3f-forcegraph).
- **Editable protocol metadata**: In the sidebar, edit each plot’s label, axis convention, connectible faces, size, voxel flag, and rotation.
- **Sort + physical layout**: Sort by label, X, Z, or ID. The list reorders *and* the village **rearranges in 3D** into a grid so the world reflects the sort (e.g. “who’s online”, “friends nearby”, “event booths”).
- **Plot colors**: Each plot gets a persistent random hex color so you can tell them apart when the list or layout changes.

## User stories (from the demo)

- *As a VR user I want my VR city to show all the people currently online.*  
- *As a WebXR user I want my friends’ homes and mine to be near each other.*  
- *We are having a convention and want others to be able to add their booths to our space.*

Sort + physical layout is the mechanic that supports these: the village literally reorders in the world based on whatever you sort by (or future fields like “online”, “friendGroup”, “eventId”).

## Tech

- **React** + **TypeScript** + **Vite**
- **React Three Fiber** + **@react-three/drei** for 3D
- **r3f-forcegraph** for the connection graph view

## Run

```bash
npm install
npm run dev
```

Open the dev URL (e.g. `http://localhost:5173`).

## Build

```bash
npm run build
```

## License

MIT — see [LICENSE](LICENSE).
