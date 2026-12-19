# Natureza do Canadá

Mapa interativo da natureza do Canadá: 127 lugares naturais (com todos os parques nacionais em terra), as 15 ecozonas oficiais, 6 roteiros de carro e busca de cidades, vilas e bairros. Em português, inglês, espanhol e francês.

Site: https://panther-os.github.io/natureza-do-canada/

## Como está organizado

- Cada lugar, roteiro, ecozona e província tem endereço próprio, por exemplo `/lugar/moraine-lake/`, `/en/place/moraine-lake/` e `/fr/lieu/moraine-lake/`. Cada página já vem com título, descrição, dados estruturados e links, para o Google indexar.
- `assets/`: CSS e JavaScript do app, compartilhados por todas as páginas e guardados em cache.
- `sw.js` e `manifest.webmanifest`: dá para instalar na tela do celular, e o app abre sem sinal com o que já foi visto.
- `src/`: código-fonte. `build_site.py` gera o site a partir de `app.html`, `*.js` e `data.json`.
- `tests/suite.py`: testes no Chrome e no WebKit (motor do Safari), rodados a cada envio pelo GitHub Actions.

## Fontes

Imagens de satélite: Powered by Esri (Esri, Maxar, Earthstar Geographics). Mapa: OpenFreeMap, OpenMapTiles e OpenStreetMap (ODbL). Relevo: Mapzen/AWS Terrain Tiles. Ecozonas: Agriculture and Agri-Food Canada. Cidades: GeoNames (CC BY 4.0). Ruas: Photon / OpenStreetMap. Clima: Open-Meteo (CC BY 4.0, uso não comercial). Fotos: Wikipedia e Wikimedia Commons, com autor e licença em cada foto.
