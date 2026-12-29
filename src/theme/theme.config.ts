export interface ThemeConfig {
  id: string;
  name: string;
  colors: {
    bg: string;
    parchment: string;
    warmWood: string;
    outline: string;
    matcha: string;
    terracotta: string;
    berry: string;
    creamLight: string;
    woodDark: string;
    gold: string;
  };
  fonts: {
    display: string;
    body: string;
  };
  assetBasePath: string;
  assets: {
    guests: Record<string, string>;
    vessels: Record<string, string>;
    stations: Record<string, string>;
    ui: Record<string, string>;
  };
}

export const themeConfig: ThemeConfig = {
  id: 'cafe-warm',
  name: 'Ciepła Kawiarnia',
  colors: {
    bg: '#FBF6EE',
    parchment: '#F3E7D3',
    warmWood: '#C68B59',
    outline: '#3E2723',
    matcha: '#7A9E7E',
    terracotta: '#E06D3B',
    berry: '#C84B5B',
    creamLight: '#FFFDF9',
    woodDark: '#8C5832',
    gold: '#D4A359',
  },
  fonts: {
    display: '"Fredoka", sans-serif',
    body: '"Nunito", sans-serif',
  },
  assetBasePath: '/assets/themes/default',
  assets: {
    guests: {
      student: '/assets/themes/default/guests/student.png',
      designer: '/assets/themes/default/guests/designer.png',
      office_worker: '/assets/themes/default/guests/office_worker.png',
      beret_lady: '/assets/themes/default/guests/beret_lady.png',
    },
    vessels: {
      malutka_filizanka: '/assets/themes/default/vessels/malutka_filizanka.png',
      mala_czarka_ekspres: '/assets/themes/default/vessels/mala_czarka_ekspres.png',
      szklana_filizanka: '/assets/themes/default/vessels/szklana_filizanka.png',
      kolorowa_filizanka: '/assets/themes/default/vessels/kolorowa_filizanka.png',
      duza_szklanka: '/assets/themes/default/vessels/duza_szklanka.png',
      kubek_dobra_ta_kawa: '/assets/themes/default/vessels/kubek_dobra_ta_kawa.png',
      kubek_brazowy_bez_ucha: '/assets/themes/default/vessels/kubek_brazowy_bez_ucha.png',
      szklanka_ryflowana_przezroczysta: '/assets/themes/default/vessels/szklanka_ryflowana_przezroczysta.png',
      szklanka_niska_szeroka: '/assets/themes/default/vessels/szklanka_niska_szeroka.png',
      niska_szklanka: '/assets/themes/default/vessels/niska_szklanka.png',
      bialy_kubek_zloty_brzeg: '/assets/themes/default/vessels/bialy_kubek_zloty_brzeg.png',
      kubek_z_uszkami_dzieci: '/assets/themes/default/vessels/kubek_z_uszkami_dzieci.png',
      krysztalowa_szklanka: '/assets/themes/default/vessels/krysztalowa_szklanka.png',
      kieliszek_do_wina: '/assets/themes/default/vessels/kieliszek_do_wina.png',
      szklanka_long: '/assets/themes/default/vessels/szklanka_long.png',
      kieliszek_szeroki_nozka: '/assets/themes/default/vessels/kieliszek_szeroki_nozka.png',
      ryflowana_szklanka_nozka: '/assets/themes/default/vessels/ryflowana_szklanka_nozka.png',
      niska_szeroka_krysztalowa: '/assets/themes/default/vessels/niska_szeroka_krysztalowa.png',
      brazowa_ornamentowa_szklanka: '/assets/themes/default/vessels/brazowa_ornamentowa_szklanka.png',
      niska_pomaranczowa_ryflowana: '/assets/themes/default/vessels/niska_pomaranczowa_ryflowana.png',
      duza_szklanka_z_uchem: '/assets/themes/default/vessels/duza_szklanka_z_uchem.png',
      ciemnozielona_filizanka: '/assets/themes/default/vessels/ciemnozielona_filizanka.png',
    },
    stations: {
      espresso_machine: '/assets/themes/default/stations/espresso_machine.png',
      grinders: '/assets/themes/default/stations/grinders.png',
      kettle: '/assets/themes/default/stations/kettle.png',
      shaker: '/assets/themes/default/stations/shaker.png',
    },
    ui: {
      logo: '/assets/themes/default/ui/logo.png',
    },
  },
};
