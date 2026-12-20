export interface LoycaReward {
  key: string;
  stampsRequired: number;
  title: string;
  description: string;
}

export const LOYCA_CONFIG = {
  maxStamps: 15,
  ruleText: '1 stamp per transaksi ya kak!',
  cardTitle: 'Kartu Loyca Awi',
  rewards: [
    {
      key: 'disc_5_pct',
      stampsRequired: 3,
      title: 'Diskon 5%',
      description: 'Potongan 5% untuk order aplikasi berikutnya',
    },
    {
      key: 'cashback_10k',
      stampsRequired: 6,
      title: 'Cashback Rp 10.000',
      description: 'Cashback langsung ke e-wallet / potong order',
    },
    {
      key: 'disc_5k',
      stampsRequired: 10,
      title: 'Diskon Rp 5.000',
      description: 'Potongan harga tanpa minimal pembelian',
    },
    {
      key: 'free_1_item',
      stampsRequired: 15,
      title: 'Gratis 1 Item',
      description: 'Bebas pilih 1 paket aplikasi pilihan toko',
    },
  ] as LoycaReward[],
};
