// L'ombre d'une fenêtre. Calcul repris de la banque blender-aliments (windowShadow, src/light.js) et adapté à la lumière de ce site.
// La lumière n'est pas un point mais une surface ronde, large de SOURCE (diamètre / distance). Deux cartes d'ombre sont dessinées depuis elle : les faces
// éclairées (ce qui est à l'ombre) et les faces cachées (où finit l'ingrédient, donc à quelle distance il est du point qui reçoit son ombre).
// Cette distance règle tout : au pied, l'ombre est nette et sombre ; plus loin, elle s'élargit, s'éclaircit et se réchauffe.
// Pas de bruit : les échantillons sont fixes, rien ne scintille quand la pizza roule. Demande THREE.BasicShadowMap (profondeurs brutes).
// Différence avec la banque : la zone couverte est un rectangle, plus large que haut. Le rayon est donc un vecteur : la même taille réelle dans les deux sens.
import * as THREE from 'three';

export const SOURCE = 0.24, PRES = 4, LOIN = 11, HAUTEUR = 1.25; // la caméra d'ombre de lumiere.js ; HAUTEUR : demi-hauteur couverte, fixe
const PORTEE = LOIN - PRES, n = (v) => v.toFixed(6);
/** Rayon de la fenêtre dans la carte d'ombre, par unité de profondeur, pour une demi-largeur couverte. */
export const rayon = (demi) => SOURCE / 2 * PORTEE / (2 * demi);
/** Nombre d'échantillons [recherche, flou]. */
export const QUALITES = { fine: [64, 160], ordinateur: [20, 32], telephone: [14, 20] };

const ombre = ([recherche, flou]) => /* glsl */`
  vec3 fenetreContact = vec3( 1.0 ); // ce qu'il reste de la lumière de la pièce au pied d'un ingrédient
  vec2 fenetreDisque( int i, int total ) {
    float r = sqrt( ( float( i ) + 0.5 ) / float( total ) ), t = float( i ) * 2.399963229728653;
    return vec2( cos( t ), sin( t ) ) * r;
  }
  // part de lumière en uv pour un point de profondeur z : quatre texels comparés, puis interpolés
  float fenetreCompare( sampler2D carte, vec2 taille, vec2 uv, float z ) {
    vec2 p = uv * taille - 0.5, f = fract( p ); ivec2 i = ivec2( floor( p ) ), m = ivec2( taille ) - 1;
    vec4 d = vec4( texelFetch( carte, clamp( i, ivec2( 0 ), m ), 0 ).r, texelFetch( carte, clamp( i + ivec2( 1, 0 ), ivec2( 0 ), m ), 0 ).r,
      texelFetch( carte, clamp( i + ivec2( 0, 1 ), ivec2( 0 ), m ), 0 ).r, texelFetch( carte, clamp( i + 1, ivec2( 0 ), m ), 0 ).r );
    vec4 s = step( vec4( z ), d );
    return mix( mix( s.x, s.y, f.x ), mix( s.z, s.w, f.x ), f.y );
  }
  // normale et lumiere : la surface qui reçoit l'ombre et la direction de la fenêtre, vues de la caméra. largeur : rayon horizontal, 0 pour la seconde carte
  vec3 fenetreOmbre( sampler2D carte, vec2 taille, float intensite, float biais, float largeur, vec4 coord, vec3 normale, vec3 lumiere ) {
    coord.xyz /= coord.w;
    if ( largeur == 0.0 || coord.x <= 0.0 || coord.x >= 1.0 || coord.y <= 0.0 || coord.y >= 1.0 || coord.z > 1.0 ) return vec3( 1.0 );
    float face = dot( normale, lumiere ); if ( face < - 0.02 ) return vec3( 0.0 ); // tournée à l'opposé de la fenêtre
    vec2 r = vec2( largeur, ${n(rayon(HAUTEUR))} ); // le rectangle couvert : un rayon pour chaque sens
    // profondeur du plan qui reçoit l'ombre autour du point : une surface penchée ne doit pas s'assombrir elle-même sous un grand flou
    vec3 ax = normalize( cross( normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ), lumiere ) ), ay = cross( lumiere, ax );
    vec2 pente = vec2( dot( normale, ax ), dot( normale, ay ) ) / max( face, 0.2 ) * ( ${n(SOURCE / 2)} / r );
    vec2 bout = r * ${n(0.36 / PORTEE)}; float z = coord.z + biais, somme = 0.0, tout = 0.0;
    for ( int i = 0; i < ${recherche}; i ++ ) {
      vec2 q = fenetreDisque( i, ${recherche} ), o = q * bout;
      float ici = z + dot( pente, o ), dessus = ici - texture2D( carte, coord.xy + o ).r, fin = dessus;
      #if NUM_DIR_LIGHT_SHADOWS > 1
        fin = ici - texture2D( directionalShadowMap[ 1 ], coord.xy + o ).r;
        if ( fin < - ${n(0.008 / PORTEE)} ) fin = dessus; // pas de face cachée à cet endroit
      #endif
      fin = clamp( fin, 0.0, dessus );
      // l'ingrédient le plus proche compte le plus
      float p = smoothstep( 0.0, ${n(0.006 / PORTEE)}, dessus ) * ( 1.02 - dot( q, q ) ) / ( ( fin + ${n(0.025 / PORTEE)} ) * ( fin + ${n(0.025 / PORTEE)} ) );
      somme += p * fin; tout += p;
    }
    if ( tout < 0.0001 ) return vec3( 1.0 );
    // jamais plus net que la carte ne le permet dans son sens le plus grossier : le bord garde la même douceur partout
    float ecart = somme / tout, mini = max( 1.3 / ( taille.x * r.x ), 1.3 / ( taille.y * r.y ) ), claire = 0.0; vec2 flou = min( r * max( ecart, mini ), bout );
    for ( int i = 0; i < ${flou}; i ++ ) { vec2 o = fenetreDisque( i, ${flou} ) * flou; claire += fenetreCompare( carte, taille, coord.xy + o, z + dot( pente, o ) ); }
    float noir = ( 1.0 - claire / float( ${flou} ) ) * intensite, loin = ecart * ${n(PORTEE)};
    // au pied, l'ingrédient cache aussi la pièce (rien à ajouter sur un côté déjà détourné de la fenêtre)
    fenetreContact = 1.0 - noir * smoothstep( 0.12, 0.55, face ) * ( 0.10 + 0.42 * exp( - loin / 0.075 ) ) * vec3( 0.88, 1.0, 1.12 );
    // plus loin, la pièce et la lumière chaude renvoyée par la pizza remplissent l'ombre
    return mix( vec3( 1.0 ), vec3( 0.40, 0.32, 0.22 ) * smoothstep( 0.02, 0.40, loin ), noir );
  }
  // pour THREE.ShadowMaterial : le plateau, toujours horizontal
  float getShadow( sampler2D carte, vec2 taille, float intensite, float biais, float largeur, vec4 coord ) {
    #if NUM_DIR_LIGHTS > 0
      return fenetreOmbre( carte, taille, intensite, biais, largeur, coord, normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ), directionalLights[ 0 ].direction ).g;
    #else
      return 1.0;
    #endif
  }
`;

let posee = null;
/** three.js compose ses matières à partir de ces textes ; seule la branche de BasicShadowMap change, l'ancienne ombre reste prête. Rend faux si three.js a changé. */
export function installer(qualite) {
  if (posee !== null) return posee;
  const C = THREE.ShaderChunk, ligne = C.lights_fragment_begin.split('\n').find((l) => l.includes('getShadow( directionalShadowMap[ i ]')), a = C.shadowmap_pars_fragment.lastIndexOf('float getShadow( sampler2D shadowMap');
  const douce = ligne?.replace('getShadow(', 'fenetreOmbre(').replace(/vDirectionalShadowCoord\[ i \] \) : 1\.0;/, 'vDirectionalShadowCoord[ i ], nonPerturbedNormal, directLight.direction ) : vec3( 1.0 );');
  if (a < 0 || !douce?.endsWith('vec3( 1.0 );')) { console.warn('fenetre.js : cette version de three.js a d’autres ombres, l’ombre légère la remplace'); return (posee = false); }
  const base = '#if ! defined( SHADOWMAP_TYPE_PCF ) && ! defined( SHADOWMAP_TYPE_VSM )';
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.slice(0, a) + ombre(QUALITES[qualite]) + C.shadowmap_pars_fragment.slice(a).replace('getShadow(', 'ombreDure(');
  C.lights_fragment_begin = C.lights_fragment_begin.replace(ligne, () => `${base}\n${douce}\n#else\n${ligne}\n#endif`);
  // FENETRE_CONTACT : la part qu'en prend une matière (voir pizza.js, dont les ombres de contact sont déjà calculées). Rien pour celles qui ne le définissent pas :
  // le dessin de l'assiette n'a pas de lumière, donc pas ce calcul, et ne se compilerait plus.
  C.aomap_fragment += `\n#if defined( FENETRE_CONTACT ) && defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0\n${base}\n  { vec3 c = mix( vec3( 1.0 ), fenetreContact, FENETRE_CONTACT ); reflectedLight.indirectDiffuse *= c; reflectedLight.indirectSpecular *= c; }\n#endif\n#endif\n`;
  return (posee = true);
}

/** Chaque lumière dessine ses faces : celles que la fenêtre voit pour la première carte, les faces cachées pour la seconde. Une matière qui impose shadowSide la garde. */
export function facesDe(scene, lumiere, cote) {
  const { shadow } = lumiere, d = shadow.updateMatrices;
  shadow.updateMatrices = (l) => {
    if (lumiere.castShadow) scene.traverse((o) => { if (o.castShadow && o.material) for (const m of [o.material].flat()) { m.userData.cote ??= m.shadowSide ?? 'libre'; m.shadowSide = m.userData.cote === 'libre' ? cote(m) : m.userData.cote; } });
    d.call(shadow, l);
  };
}
