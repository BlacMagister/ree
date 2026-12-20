import { DirectionalLight, HemisphereLight, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createTower } from './tower'

const renderer = new WebGLRenderer({ antialias: true, alpha: true })
document.body.append(renderer.domElement)
const scene = new Scene()
const camera = new PerspectiveCamera(45, 1, 0.1, 100)
camera.position.set(6, 4, 9)
const light = new DirectionalLight(0xffddbb, 3)
light.position.set(4, 6, 2)
scene.add(createTower(6), light, new HemisphereLight(0xbaceff, 0x492378, 1.4))
const controls = new OrbitControls(camera, renderer.domElement)
controls.enablePan = false
controls.update()
const render = () => renderer.render(scene, camera)
controls.addEventListener('change', render)
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
  render()
}
window.addEventListener('resize', resize)
resize()
