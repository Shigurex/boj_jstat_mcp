export interface DatabaseInfo {
  code: string;
  nameJa: string;
  nameEn: string;
  category: string;
}

export const DATABASES: DatabaseInfo[] = [
  // 金利（預金・貸出関連） / Interest Rates (Deposits & Loans)
  {
    code: "IR01",
    nameJa: "基準割引率および基準貸付利率",
    nameEn: "Basic Discount Rate and Basic Loan Rate",
    category: "Interest Rates",
  },
  {
    code: "IR02",
    nameJa: "預金種類別店頭表示金利の平均年利率等",
    nameEn: "Average Interest Rates Posted at Financial Institutions by Type of Deposit",
    category: "Interest Rates",
  },
  {
    code: "IR03",
    nameJa: "定期預金の預入期間別平均金利",
    nameEn: "Average Interest Rates on Time Deposits by Term",
    category: "Interest Rates",
  },
  {
    code: "IR04",
    nameJa: "貸出約定平均金利",
    nameEn: "Average Contracted Interest Rates on Loans and Discounts",
    category: "Interest Rates",
  },
  // マーケット関連 / Market-Related
  {
    code: "FM01",
    nameJa: "無担保コールO/N物レート（毎営業日）",
    nameEn: "Uncollateralized Overnight Call Rate (Daily)",
    category: "Money Market",
  },
  {
    code: "FM02",
    nameJa: "短期金融市場金利",
    nameEn: "Short-Term Money Market Rates",
    category: "Money Market",
  },
  {
    code: "FM03",
    nameJa: "短期金融市場残高",
    nameEn: "Short-Term Money Market Outstanding Amounts",
    category: "Money Market",
  },
  {
    code: "FM04",
    nameJa: "コール市場残高",
    nameEn: "Call Money Market Outstanding Amounts",
    category: "Money Market",
  },
  {
    code: "FM05",
    nameJa: "公社債発行・償還および現存額",
    nameEn: "Issues, Redemptions, and Outstanding Amounts of Bonds",
    category: "Money Market",
  },
  {
    code: "FM06",
    nameJa: "公社債消化状況（利付国債）",
    nameEn: "Absorption of Government Bonds (Interest-Bearing)",
    category: "Money Market",
  },
  {
    code: "FM07",
    nameJa: "（参考）国債窓口販売額・窓口販売率（2004年1月まで）",
    nameEn: "Reference: Over-the-Counter Sales of Government Bonds (Until Jan 2004)",
    category: "Money Market",
  },
  {
    code: "FM08",
    nameJa: "外国為替市況",
    nameEn: "Foreign Exchange Rates",
    category: "Money Market",
  },
  {
    code: "FM09",
    nameJa: "実効為替レート",
    nameEn: "Effective Exchange Rates",
    category: "Money Market",
  },
  // 各種決済 / Payment and Settlement
  {
    code: "PS01",
    nameJa: "各種決済",
    nameEn: "Payment and Settlement Statistics",
    category: "Payment and Settlement",
  },
  {
    code: "PS02",
    nameJa: "フェイルの発生状況",
    nameEn: "Fails in JGB Settlement",
    category: "Payment and Settlement",
  },
  // 預金・マネー・貸出 / Deposits, Money, and Lending
  {
    code: "MD01",
    nameJa: "マネタリーベース",
    nameEn: "Monetary Base",
    category: "Deposits and Money",
  },
  {
    code: "MD02",
    nameJa: "マネーストック",
    nameEn: "Money Stock",
    category: "Deposits and Money",
  },
  {
    code: "MD03",
    nameJa: "マネタリーサーベイ",
    nameEn: "Monetary Survey",
    category: "Deposits and Money",
  },
  {
    code: "MD04",
    nameJa: "（参考）マネーサプライ（M2+CD）増減と信用面の対応",
    nameEn: "Reference: Money Supply (M2+CD) Changes and Credit Counterparts",
    category: "Deposits and Money",
  },
  {
    code: "MD05",
    nameJa: "通貨流通高",
    nameEn: "Currency in Circulation",
    category: "Deposits and Money",
  },
  {
    code: "MD06",
    nameJa: "日銀当座預金増減要因と金融調節（実績）",
    nameEn: "Sources of Changes in Current Account Balances at the BOJ and Market Operations",
    category: "Deposits and Money",
  },
  {
    code: "MD07",
    nameJa: "準備預金額",
    nameEn: "Reserve Requirement Amounts",
    category: "Deposits and Money",
  },
  {
    code: "MD08",
    nameJa: "業態別の日銀当座預金残高",
    nameEn: "Current Account Balances at the BOJ by Sector",
    category: "Deposits and Money",
  },
  {
    code: "MD09",
    nameJa: "マネタリーベースと日本銀行の取引",
    nameEn: "Monetary Base and the BOJ's Transactions",
    category: "Deposits and Money",
  },
  {
    code: "MD10",
    nameJa: "預金者別預金",
    nameEn: "Deposits by Depositor",
    category: "Deposits and Money",
  },
  {
    code: "MD11",
    nameJa: "預金・現金・貸出金",
    nameEn: "Deposits, Vault Cash, and Loans",
    category: "Deposits and Money",
  },
  {
    code: "MD12",
    nameJa: "都道府県別預金・現金・貸出金",
    nameEn: "Deposits, Vault Cash, and Loans by Prefecture",
    category: "Deposits and Money",
  },
  {
    code: "MD13",
    nameJa: "貸出・預金動向",
    nameEn: "Loans and Deposits Trends",
    category: "Deposits and Money",
  },
  {
    code: "MD14",
    nameJa: "定期預金の残高および新規受入高",
    nameEn: "Time Deposits Outstanding and New Acceptance",
    category: "Deposits and Money",
  },
  // 貸出 / Loans
  {
    code: "LA01",
    nameJa: "貸出先別貸出金",
    nameEn: "Loans by Borrower",
    category: "Loans",
  },
  {
    code: "LA02",
    nameJa: "日本銀行貸出",
    nameEn: "BOJ Loans",
    category: "Loans",
  },
  {
    code: "LA03",
    nameJa: "その他貸出残高",
    nameEn: "Other Loans Outstanding",
    category: "Loans",
  },
  {
    code: "LA04",
    nameJa: "コミットメントライン契約額、利用額",
    nameEn: "Commitment Line Contracts and Usage",
    category: "Loans",
  },
  {
    code: "LA05",
    nameJa: "主要銀行貸出動向アンケート調査",
    nameEn: "Senior Loan Officer Opinion Survey on Bank Lending Practices",
    category: "Loans",
  },
  // 金融機関バランスシート / Financial Institution Balance Sheets
  {
    code: "BS01",
    nameJa: "日本銀行勘定",
    nameEn: "BOJ Accounts",
    category: "Balance Sheets",
  },
  {
    code: "BS02",
    nameJa: "民間金融機関の資産・負債",
    nameEn: "Assets and Liabilities of Domestically Licensed Banks",
    category: "Balance Sheets",
  },
  // 資金循環 / Flow of Funds
  {
    code: "FF",
    nameJa: "資金循環",
    nameEn: "Flow of Funds",
    category: "Flow of Funds",
  },
  // その他の日本銀行関連 / Other BOJ-Related
  {
    code: "OB01",
    nameJa: "日本銀行の対政府取引",
    nameEn: "BOJ's Transactions with the Government",
    category: "Other BOJ",
  },
  {
    code: "OB02",
    nameJa: "日本銀行が受入れている担保の残高",
    nameEn: "Collateral Accepted by the BOJ",
    category: "Other BOJ",
  },
  // 短観 / Tankan
  {
    code: "CO",
    nameJa: "短観",
    nameEn: "Tankan (Short-Term Economic Survey of Enterprises in Japan)",
    category: "Tankan",
  },
  // 物価 / Prices
  {
    code: "PR01",
    nameJa: "企業物価指数",
    nameEn: "Producer Price Index",
    category: "Prices",
  },
  {
    code: "PR02",
    nameJa: "企業向けサービス価格指数",
    nameEn: "Services Producer Price Index",
    category: "Prices",
  },
  {
    code: "PR03",
    nameJa: "製造業部門別投入・産出物価指数",
    nameEn: "Input-Output Price Index of the Manufacturing Industry by Sector",
    category: "Prices",
  },
  {
    code: "PR04",
    nameJa: "＜サテライト指数＞最終需要・中間需要物価指数",
    nameEn: "Satellite Index: Final Demand-Intermediate Demand Price Index",
    category: "Prices",
  },
  // 財政関連 / Fiscal
  {
    code: "PF01",
    nameJa: "財政資金収支",
    nameEn: "Fiscal Funds Settlements",
    category: "Fiscal",
  },
  {
    code: "PF02",
    nameJa: "政府債務",
    nameEn: "Government Debt",
    category: "Fiscal",
  },
  // 国際収支・BIS関連 / Balance of Payments & BIS
  {
    code: "BP01",
    nameJa: "国際収支統計",
    nameEn: "Balance of Payments",
    category: "Balance of Payments and BIS",
  },
  {
    code: "BIS",
    nameJa: "BIS国際資金取引統計および国際与信統計",
    nameEn: "BIS International Banking Statistics",
    category: "Balance of Payments and BIS",
  },
  {
    code: "DER",
    nameJa: "デリバティブ取引に関する定例市場報告",
    nameEn: "Regular Derivatives Market Statistics in Japan",
    category: "Balance of Payments and BIS",
  },
  // その他 / Other
  {
    code: "OT",
    nameJa: "その他",
    nameEn: "Other Statistics",
    category: "Other",
  },
];
