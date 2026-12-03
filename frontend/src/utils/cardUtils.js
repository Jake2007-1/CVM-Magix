import cartesData from "../assets/cartes/cartes.json";

const cardsMap = new Map(cartesData.map(c => [c.id, c]));
const cardImageModules = import.meta.glob("../assets/img/cartes/*.png", { eager: true, import: "default" });

export function getCardDetails(cardId) {
    const info = cardsMap.get(cardId);
    const name = info ? info.name : `Carte #${cardId}`;
    const imgPath = `../assets/img/cartes/${name}.png`;
    const image = cardImageModules[imgPath] || null;
    return {
        name,
        image,
        baseMechanics: info?.mechanics || [],
    };
}

export function hasMechanic(mechanics = [], keyword) {
    if (!mechanics) return false;
    const kw = keyword.toLowerCase();
    return mechanics.some(m => m.toLowerCase().includes(kw));
}

export function isBattlecryCard(mechanics = []) {
    return hasMechanic(mechanics, "battlecry") || hasMechanic(mechanics, "battle cry");
}
