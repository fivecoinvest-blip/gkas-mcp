export type PayoutBankType = "mobile" | "bank_account" | "crypto";

export interface PayoutBank {
  bankNumber: string;
  code: string;
  name: string;
  type: PayoutBankType;
  digitLengths?: number[];
}

export const DEFAULT_ENABLED_PAYOUT_BANKS = ["GCASH", "MAYA", "GTB"];

export const PAYOUT_BANKS: PayoutBank[] = [
  { bankNumber: "1", code: "U", name: "USDT", type: "crypto" },
  { bankNumber: "233", code: "GCASH", name: "GCASH", type: "mobile", digitLengths: [11] },
  { bankNumber: "235", code: "GRABPAY", name: "GRABPAY", type: "mobile" },
  { bankNumber: "882", code: "MAYA", name: "MAYA", type: "mobile", digitLengths: [11, 12] },
  { bankNumber: "883", code: "ANZBP", name: "ANZ Banking Group Ltd.", type: "bank_account" },
  { bankNumber: "884", code: "ALKBP", name: "AllBank, Inc.", type: "bank_account" },
  { bankNumber: "885", code: "AIIPP", name: "Amanah Islamic Bank", type: "bank_account" },
  { bankNumber: "886", code: "AUBKP", name: "Asia United Bank Corporation", type: "bank_account" },
  { bankNumber: "887", code: "BNORP", name: "BDO", type: "bank_account", digitLengths: [12] },
  { bankNumber: "888", code: "BDONP", name: "BDO Network Bank", type: "bank_account" },
  { bankNumber: "889", code: "BPIownbank", name: "BANK OF THE PHIL. ISLANDS", type: "bank_account", digitLengths: [10] },
  { bankNumber: "890", code: "KARUP", name: "Bankko Kabayan, Inc", type: "bank_account" },
  { bankNumber: "891", code: "OWN", name: "OWN BANK", type: "bank_account", digitLengths: [12] },
  { bankNumber: "892", code: "ZTI", name: "Zybi Tech Inc", type: "bank_account" },
  { bankNumber: "893", code: "BKKBP", name: "Bankkok Bank - Manila Branch", type: "bank_account" },
  { bankNumber: "894", code: "UBI", name: "UNOBank Inc", type: "bank_account" },
  { bankNumber: "896", code: "MRTCP", name: "Bankko Mabuhay, Inc", type: "bank_account" },
  { bankNumber: "897", code: "MNGE", name: "Mango eWallet", type: "mobile" },
  { bankNumber: "899", code: "BOFAP", name: "Bank of America, N.A - Manila Branch", type: "bank_account" },
  { bankNumber: "900", code: "PFSC", name: "PPS-PEPPFinancialServicesCorporation", type: "bank_account" },
  { bankNumber: "901", code: "BKCHP", name: "Bank of China Ltd. -Manila Branch", type: "bank_account" },
  { bankNumber: "902", code: "PNB", name: "Philippine National Bank", type: "bank_account", digitLengths: [12] },
  { bankNumber: "903", code: "PABIP", name: "Bank of Commerce", type: "bank_account" },
  { bankNumber: "905", code: "FLRUP", name: "Bank of Florida, Inc.", type: "bank_account" },
  { bankNumber: "906", code: "PDAE", name: "PhilippineDigitalAssetExchange", type: "bank_account" },
  { bankNumber: "907", code: "MKRUP", name: "Bank of Makati, Inc.", type: "bank_account" },
  { bankNumber: "908", code: "CIPHP", name: "CIMB Bank Philippines, Inc", type: "bank_account", digitLengths: [14] },
  { bankNumber: "910", code: "CTCBP", name: "CTBC Bank (Philippines) Corp", type: "bank_account" },
  { bankNumber: "911", code: "BDOU", name: "BDO Unibank, Inc.", type: "bank_account", digitLengths: [12] },
  { bankNumber: "912", code: "RUCAP", name: "Camalig Bank, Inc", type: "bank_account" },
  { bankNumber: "914", code: "CNRLP", name: "Cantilan Bank, Inc", type: "bank_account" },
  { bankNumber: "915", code: "LFSP", name: "LULU FINANCIAL SERVICES PHILS", type: "bank_account" },
  { bankNumber: "917", code: "CELRP", name: "Cebuana Lhuillier Bank / Cebuana Xpress", type: "bank_account" },
  { bankNumber: "918", code: "GNPI", name: "Gpay Network PH, Inc.", type: "bank_account" },
  { bankNumber: "919", code: "CHBKP", name: "China Bank", type: "bank_account", digitLengths: [10, 12] },
  { bankNumber: "921", code: "CHSVP", name: "China Bank Savings", type: "bank_account", digitLengths: [10, 12] },
  { bankNumber: "922", code: "CITIP", name: "Citibank, N.A. - Manila Branch", type: "bank_account" },
  { bankNumber: "923", code: "CBC", name: "China Banking Corporation", type: "bank_account", digitLengths: [10, 12] },
  { bankNumber: "925", code: "BPID", name: "BPI Direct BankO, Inc., A Savings Bank", type: "bank_account" },
  { bankNumber: "926", code: "UDB", name: "UnionDigital Bank", type: "bank_account" },
  { bankNumber: "927", code: "CUOBP", name: "Community Rural Bank of Romblon", type: "bank_account" },
  { bankNumber: "928", code: "USB", name: "UCPB Savings Bank", type: "bank_account" },
  { bankNumber: "929", code: "COUKP", name: "Country Builders Bank, Inc", type: "bank_account" },
  { bankNumber: "930", code: "DEUTP", name: "Deutsche Bank AG - Manila Branch", type: "bank_account" },
  { bankNumber: "931", code: "TB", name: "Tonik Bank", type: "bank_account", digitLengths: [12, 14] },
  { bankNumber: "932", code: "DBPHP", name: "Development Bank of the Philippines", type: "bank_account" },
  { bankNumber: "933", code: "DCDEP", name: "Dumaguete City Development Bank, Inc.", type: "bank_account" },
  { bankNumber: "934", code: "SSB", name: "Sun Savings Bank, Inc.", type: "bank_account" },
  { bankNumber: "935", code: "DUMTP", name: "Dungganon Bank, Inc.", type: "bank_account" },
  { bankNumber: "936", code: "PPB", name: "PalawanPay", type: "mobile" },
  { bankNumber: "937", code: "EWBCP", name: "East West Banking Corporation", type: "bank_account", digitLengths: [12] },
  { bankNumber: "938", code: "PASB", name: "Pacific Ace Savings Bank", type: "bank_account" },
  { bankNumber: "939", code: "EQSNP", name: "Equicom Savings Bank, Inc.", type: "bank_account" },
  { bankNumber: "940", code: "NB", name: "Netbank", type: "bank_account" },
  { bankNumber: "941", code: "FIOOP", name: "First Consolidated Bank, Inc.", type: "bank_account" },
  { bankNumber: "942", code: "LDB", name: "Luzon Development Bank", type: "bank_account" },
  { bankNumber: "943", code: "GRBUP", name: "Guagua Rural Bank, Inc.", type: "bank_account" },
  { bankNumber: "944", code: "LSB", name: "Legazpi Savings Bank", type: "bank_account" },
  { bankNumber: "946", code: "ISLAB", name: "ISLA Bank (A Thrift Bank), Inc.", type: "bank_account" },
  { bankNumber: "948", code: "INB", name: "Infoserve / Nationlink", type: "bank_account" },
  { bankNumber: "949", code: "ICBCP", name: "ICBC - Manila Branch", type: "bank_account" },
  { bankNumber: "950", code: "GTB", name: "GoTyme Bank", type: "bank_account", digitLengths: [12] },
  { bankNumber: "951", code: "INGBP", name: "ING Bank, N.V - Manila Branch", type: "bank_account" },
  { bankNumber: "952", code: "ERB", name: "Entrepreneur Rural Bank, Inc. / ENTRP", type: "bank_account" },
  { bankNumber: "953", code: "IBKOP", name: "Industrial Bank of Korer - Manila", type: "bank_account" },
  { bankNumber: "955", code: "BRB", name: "Binangonan Rural Bank / BRBDigital", type: "bank_account" },
  { bankNumber: "956", code: "ALW", name: "Alipay / Lazada Wallet", type: "bank_account" },
  { bankNumber: "958", code: "SME", name: "CARD SME Bank", type: "bank_account" },
  { bankNumber: "959", code: "CRD", name: "CARD Bank Inc", type: "bank_account" },
  { bankNumber: "960", code: "IORUP", name: "Innovative Bank, Inc.", type: "bank_account" },
  { bankNumber: "961", code: "CIS", name: "Bayad", type: "bank_account" },
  { bankNumber: "962", code: "CHASP", name: "JP Morgan Chase Bank, N.A- Manila Branch", type: "bank_account" },
  { bankNumber: "963", code: "JUCAP", name: "Juan Cash", type: "mobile" },
  { bankNumber: "964", code: "BMB", name: "Bangko Mabuhay", type: "bank_account" },
  { bankNumber: "965", code: "KOEXP", name: "KEB Hana Bank - Manila Branch", type: "bank_account" },
  { bankNumber: "966", code: "RBG", name: "Asenso", type: "bank_account" },
  { bankNumber: "967", code: "KOEXK", name: "Korea Exchange Bank", type: "bank_account" },
  { bankNumber: "968", code: "GRABP", name: "GRABPAY PHILIPPINES", type: "mobile" },
  { bankNumber: "969", code: "TLBPP", name: "Landbank/Of Bank", type: "bank_account", digitLengths: [10] },
  { bankNumber: "971", code: "BOTKP", name: "MUFG Bank,Ltd. - Manila Branch", type: "bank_account" },
  { bankNumber: "972", code: "OMNIP", name: "OMNIPAY", type: "mobile" },
  { bankNumber: "973", code: "MVSMP", name: "MVSM Bank", type: "bank_account" },
  { bankNumber: "974", code: "STARP", name: "STARPAY", type: "mobile" },
  { bankNumber: "975", code: "MAARP", name: "Malayan Bank Savings & Mortgage Bank,Inc.", type: "bank_account" },
  { bankNumber: "976", code: "MBBEP", name: "Maybank Philippines, Inc.", type: "bank_account" },
  { bankNumber: "977", code: "SHOPP", name: "SHOPEEPAY", type: "mobile" },
  { bankNumber: "978", code: "USSCP", name: "USSC", type: "bank_account" },
  { bankNumber: "979", code: "MBTCP", name: "Metrobank", type: "bank_account", digitLengths: [13] },
  { bankNumber: "980", code: "RCSAP", name: "RCBC SAVINGS BANK", type: "bank_account", digitLengths: [10] },
  { bankNumber: "981", code: "MHCBP", name: "Mizuho Bank,Ltd. - Manila Branch", type: "bank_account" },
  { bankNumber: "982", code: "QCRIP", name: "QUEZON CAPITAL RURAL BANK", type: "bank_account" },
  { bankNumber: "983", code: "CPHIP", name: "PBCOM", type: "bank_account" },
  { bankNumber: "984", code: "PRTOP", name: "PARTNER RURAL BANK", type: "bank_account" },
  { bankNumber: "985", code: "PNBMP", name: "PNB", type: "bank_account", digitLengths: [12] },
  { bankNumber: "986", code: "MIOCP", name: "MINDANAO CONSOLIDATED COOPERATIVE BANK", type: "bank_account" },
  { bankNumber: "987", code: "PHSBP", name: "PSBank", type: "bank_account", digitLengths: [12] },
  { bankNumber: "988", code: "EAWRP", name: "Komo / East West Rural Bank, Inc.", type: "bank_account" },
  { bankNumber: "989", code: "PPBUP", name: "Philippines Business Bank, Inc.", type: "bank_account" },
  { bankNumber: "990", code: "PHTBP", name: "Philippines Trust Company", type: "bank_account" },
  { bankNumber: "991", code: "UBP", name: "UNION BANK OF THE PHILIPPINES", type: "bank_account", digitLengths: [12] },
  { bankNumber: "992", code: "PHVBP", name: "Philippines Veterans Bank", type: "bank_account" },
  { bankNumber: "994", code: "PSCOP", name: "Producers Savings Bank Corporation", type: "bank_account" },
  { bankNumber: "995", code: "WEDVP", name: "Wealth Development Bank Corp.", type: "bank_account" },
  { bankNumber: "996", code: "QCDFP", name: "Queen City Development Bank", type: "bank_account" },
  { bankNumber: "997", code: "UOVBP", name: "UOB - Manila Branch", type: "bank_account" },
  { bankNumber: "998", code: "UCPBP", name: "UCPB", type: "bank_account" },
  { bankNumber: "999", code: "RARLP", name: "Rang-Ay Bank, Inc", type: "bank_account" },
  { bankNumber: "1000", code: "STLAP", name: "Sterling Bank of Asia, Inc", type: "bank_account" },
  { bankNumber: "1001", code: "ROBPP", name: "Robinsons Bank Corporation", type: "bank_account" },
  { bankNumber: "1002", code: "RUDIP", name: "Rural Bank of Digos, Inc.", type: "bank_account" },
  { bankNumber: "1003", code: "SCBLP", name: "Standard Chartered Bank - Manila Branch", type: "bank_account" },
  { bankNumber: "1005", code: "SHBKP", name: "Shinhan Bank - Manila Branch", type: "bank_account" },
  { bankNumber: "1006", code: "SMBCP", name: "SMBC - Manila Branch", type: "bank_account" },
  { bankNumber: "1788", code: "BDO", name: "BDO Unibank, Inc.", type: "bank_account", digitLengths: [12] },
  { bankNumber: "1789", code: "USS", name: "USSC Money Services", type: "bank_account" },
  { bankNumber: "1839", code: "1063", name: "Seabank", type: "bank_account" },
  { bankNumber: "1840", code: "CBS", name: "China Bank Savings", type: "bank_account", digitLengths: [10, 12] },
  { bankNumber: "1847", code: "GW_TCI", name: "TayoCash", type: "mobile" },
  { bankNumber: "1848", code: "GW_SPI", name: "SpeedyPay/eMango Pay", type: "mobile" },
  { bankNumber: "1849", code: "GW_SEC", name: "Security Bank Corporation", type: "bank_account", digitLengths: [13] },
  { bankNumber: "1850", code: "GW_QCB", name: "Queenbank", type: "bank_account" },
  { bankNumber: "1851", code: "GW_PTC", name: "Philippine Trust Company", type: "bank_account" },
  { bankNumber: "1852", code: "GW_PDX", name: "PDAX", type: "bank_account" },
  { bankNumber: "1853", code: "GW_MET", name: "Metropolitan Bank and Trust Co.", type: "bank_account", digitLengths: [13] },
  { bankNumber: "1854", code: "GW_IRI", name: "I-Remit / iCASH", type: "bank_account" },
  { bankNumber: "1855", code: "GW_DCP", name: "DCPay / COINS.PH", type: "bank_account" },
  { bankNumber: "1856", code: "DCPay", name: "DCPay Philippines Inc.", type: "bank_account" },
  { bankNumber: "1857", code: "GW_BGB", name: "BanKo, A Subsidiary of BPI", type: "bank_account" },
  { bankNumber: "1858", code: "CAM", name: "CARD MRI", type: "bank_account" },
  { bankNumber: "1859", code: "BFB", name: "Banana Fintech / BananaPay", type: "bank_account" },
  { bankNumber: "1860", code: "GW_MBS", name: "MAYABUSINESS", type: "bank_account" },
  { bankNumber: "1866", code: "SEB", name: "MariBank Philippines (A Rural Bank), Inc. (formerly Seabank PH)", type: "bank_account" },
  { bankNumber: "1912", code: "Metrobank", name: "Metropolitan Bank and Trust Company", type: "bank_account", digitLengths: [13] },
  { bankNumber: "1944", code: "paymaya", name: "PayMaya/ Maya Wallet", type: "mobile", digitLengths: [11, 12] },
  { bankNumber: "1946", code: "GXCHPHM2XXX", name: "G-Xchange / GCash", type: "mobile", digitLengths: [11] },
  { bankNumber: "1951", code: "mayabank", name: "Maya Bank", type: "bank_account", digitLengths: [12] },
  { bankNumber: "1952", code: "paymongo", name: "PAYMONGO PAYMENTS, INC.", type: "bank_account" },
  { bankNumber: "1999", code: "SB", name: "Mari Bank", type: "bank_account", digitLengths: [11] },
];

const PAYOUT_BANK_MAP = new Map<string, PayoutBank>(
  PAYOUT_BANKS.map((b) => [b.code.toUpperCase(), b])
);

export function findPayoutBank(code: string): PayoutBank | undefined {
  return PAYOUT_BANK_MAP.get(String(code || "").trim().toUpperCase());
}

export function parseEnabledPayoutBanks(raw: string | null | undefined): string[] {
  if (!raw) return [...DEFAULT_ENABLED_PAYOUT_BANKS];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_ENABLED_PAYOUT_BANKS];
    const codes = parsed
      .map((c) => String(c || "").trim().toUpperCase())
      .filter((c) => PAYOUT_BANK_MAP.has(c));
    return codes.length > 0 ? [...new Set(codes)] : [...DEFAULT_ENABLED_PAYOUT_BANKS];
  } catch {
    return [...DEFAULT_ENABLED_PAYOUT_BANKS];
  }
}
