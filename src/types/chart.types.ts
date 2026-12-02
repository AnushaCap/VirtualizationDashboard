export interface RevenueData {
  date: string;
  revenue: number;
}

export interface SalesData {
  category: string;
  sales: number;
}

export interface TrafficData {
  category: string;
  value: number;
}

export interface CampaignData {
  id: string;
  adSpend: number;
  revenue: number;
  channel: string;
}

export interface CompanyNode {
  name: string;
  children?: CompanyNode[];
}