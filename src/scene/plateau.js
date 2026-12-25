// Le plateau de la vue détaillée : le dessin de l'assiette, posé à plat sous la pizza, et l'ombre que la pizza y jette.
import * as THREE from 'three';
export function creerPlateau(scene) {
  const forme = new THREE.CircleGeometry(1.5, 128); const groupe = new THREE.Group(); groupe.rotation.order = 'YXZ'; scene.add(groupe);
  const dessin = new THREE.Mesh(forme, new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false })); dessin.renderOrder = -2;
  const ombre = new THREE.Mesh(forme, new THREE.ShadowMaterial({ opacity: 0.34, transparent: true, depthWrite: false })); ombre.receiveShadow = true; ombre.renderOrder = -1;
  dessin.rotation.x = ombre.rotation.x = -Math.PI / 2; dessin.position.y = ombre.position.y = -0.012; groupe.add(dessin); scene.add(ombre);
  return {
    async vetir(adresse) {
      const im = new Image(); im.src = adresse; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 1024; c.getContext('2d').drawImage(im, 0, 0, 1024, 1024);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; dessin.material.map?.dispose(); dessin.material.map = t; dessin.material.needsUpdate = true;
    },
    /** Panne graphique : l'ancien dessin n'existe plus, il n'y a rien à rendre. */
    oublier() { dessin.material.map = null; },
    /** Sans l'assiette, pour une photo. */
    montrer(oui) { groupe.visible = ombre.visible = oui; },
    tourner(angle) { groupe.rotation.y = angle; },
  };
}
