// Typing passages for Dino Chase
const PASSAGES = [
  "Tyrannosaurus rex had tiny arms but a massive jaw with razor sharp teeth that could crush bone in seconds. It was one of the largest meat eating dinosaurs to ever walk the earth and it hunted by smell and sight.",

  "The brave explorer ran through the jungle with a fossil in her bag. Behind her the ground shook as a giant dinosaur crashed through the trees. She had to reach her jeep before the beast could catch up to her.",

  "Dinosaurs lived on earth for over one hundred and sixty million years before a giant meteor struck the planet. Scientists study their bones and footprints to learn how they lived and what they ate every day.",

  "Paleontologists dig carefully in the dirt to find dinosaur bones. These rocks are millions of years old. By studying fossils scientists learn about animals that lived long ago before humans ever existed on the earth.",

  "The triceratops had three long horns and a large shield like bone on its head. This made it look very scary but triceratops only ate plants. It used its horns to fight other dinosaurs and protect its babies.",

  "Museums have huge skeletons made from real dinosaur bones. Visitors from all over the world come to see them. The largest dinosaur skeletons can be even bigger than a school bus. Children love to see how big dinosaurs were.",

  "Stegosaurus had huge plates along its back and spikes on its tail. Scientists think these plates helped keep the dinosaur warm or cool. The spikes were used to fight off predators that wanted to eat it.",

  "When dinosaurs died their bodies sometimes got buried in mud and sand. Over millions of years the bones turned into rock and became fossils. Diggers use special tools to carefully take fossils out of the ground.",

  "Pterosaurs were flying dinosaurs that lived at the same time as other dinosaurs. They had wings made of thin skin stretched over long bones. Some pterosaurs were as big as airplanes flying through ancient skies.",

  "Velociraptor was a small but deadly dinosaur. It hunted in packs and had sharp claws on its feet. Scientists think it was very smart and could chase down prey that tried to run away.",

  "Long ago the earth was very different. Continents were in different places and the weather was much warmer. Plants were different too and some were giant compared to plants we see today.",

  "When a meteorite hit the earth it made a huge explosion. Dust and smoke covered the sky and blocked out the sun. Dinosaurs could not find food and many died. This is how the age of dinosaurs came to an end."
];

function getRandomPassage() {
  return PASSAGES[Math.floor(Math.random() * PASSAGES.length)];
}
