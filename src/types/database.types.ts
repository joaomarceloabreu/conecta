// Gerado a partir do schema do Supabase:
//   npx supabase gen types typescript --project-id <ref> --schema public
//
// AJUSTE MANUAL (preservar ao regenerar): as colunas com CHECK constraint
// (`status`, `unidade`, `origem`) saem do gerador como `string`, porque no banco
// elas são text + check, e não enums do Postgres. Aqui elas são estreitadas para
// os literais correspondentes — é isso que permite os formulários e os badges
// trabalharem com união de tipos em vez de string solta.
// Se um dia essas colunas virarem enums no banco, o gerador passa a produzir os
// literais sozinho e este ajuste pode ser removido.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      cotacao_fornecedores: {
        Row: {
          condicao_pagamento: string | null;
          cotacao_id: string;
          created_at: string;
          fornecedor_id: string;
          frete: number;
          id: string;
          prazo_entrega_dias: number | null;
          updated_at: string;
        };
        Insert: {
          condicao_pagamento?: string | null;
          cotacao_id: string;
          created_at?: string;
          fornecedor_id: string;
          frete?: number;
          id?: string;
          prazo_entrega_dias?: number | null;
          updated_at?: string;
        };
        Update: {
          condicao_pagamento?: string | null;
          cotacao_id?: string;
          created_at?: string;
          fornecedor_id?: string;
          frete?: number;
          id?: string;
          prazo_entrega_dias?: number | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cotacao_fornecedores_cotacao_id_fkey";
            columns: ["cotacao_id"];
            isOneToOne: false;
            referencedRelation: "cotacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cotacao_fornecedores_fornecedor_id_fkey";
            columns: ["fornecedor_id"];
            isOneToOne: false;
            referencedRelation: "fornecedores";
            referencedColumns: ["id"];
          },
        ];
      };
      cotacao_propostas: {
        Row: {
          cotacao_id: string;
          created_at: string;
          fornecedor_id: string;
          id: string;
          preco_unitario: number | null;
          requisicao_item_id: string;
          updated_at: string;
          vencedor: boolean;
        };
        Insert: {
          cotacao_id: string;
          created_at?: string;
          fornecedor_id: string;
          id?: string;
          preco_unitario?: number | null;
          requisicao_item_id: string;
          updated_at?: string;
          vencedor?: boolean;
        };
        Update: {
          cotacao_id?: string;
          created_at?: string;
          fornecedor_id?: string;
          id?: string;
          preco_unitario?: number | null;
          requisicao_item_id?: string;
          updated_at?: string;
          vencedor?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "cotacao_propostas_cotacao_id_fkey";
            columns: ["cotacao_id"];
            isOneToOne: false;
            referencedRelation: "cotacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cotacao_propostas_fornecedor_id_fkey";
            columns: ["fornecedor_id"];
            isOneToOne: false;
            referencedRelation: "fornecedores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cotacao_propostas_requisicao_item_id_fkey";
            columns: ["requisicao_item_id"];
            isOneToOne: false;
            referencedRelation: "requisicao_itens";
            referencedColumns: ["id"];
          },
        ];
      };
      cotacoes: {
        Row: {
          created_at: string;
          id: string;
          observacao: string | null;
          requisicao_id: string;
          status: "aberta" | "fechada" | "cancelada";
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          observacao?: string | null;
          requisicao_id: string;
          status?: "aberta" | "fechada" | "cancelada";
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          observacao?: string | null;
          requisicao_id?: string;
          status?: "aberta" | "fechada" | "cancelada";
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cotacoes_requisicao_id_fkey";
            columns: ["requisicao_id"];
            isOneToOne: false;
            referencedRelation: "requisicoes";
            referencedColumns: ["id"];
          },
        ];
      };
      example_items: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          name: string;
          status: "active" | "inactive";
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
          status?: "active" | "inactive";
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
          status?: "active" | "inactive";
          updated_at?: string;
        };
        Relationships: [];
      };
      fornecedores: {
        Row: {
          cnpj: string;
          contato: string | null;
          created_at: string;
          email: string | null;
          id: string;
          nome_fantasia: string | null;
          razao_social: string;
          status: "ativo" | "inativo";
          telefone: string | null;
          updated_at: string;
        };
        Insert: {
          cnpj: string;
          contato?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          nome_fantasia?: string | null;
          razao_social: string;
          status?: "ativo" | "inativo";
          telefone?: string | null;
          updated_at?: string;
        };
        Update: {
          cnpj?: string;
          contato?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          nome_fantasia?: string | null;
          razao_social?: string;
          status?: "ativo" | "inativo";
          telefone?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      lotes: {
        Row: {
          codigo: string;
          created_at: string;
          custo_unitario: number;
          fornecedor_id: string;
          id: string;
          nota_fiscal_id: string | null;
          pedido_id: string;
          produto_id: string;
          quantidade_disponivel: number;
          quantidade_recebida: number;
          recebimento_id: string;
          sequencia: number;
        };
        Insert: {
          codigo: string;
          created_at?: string;
          custo_unitario: number;
          fornecedor_id: string;
          id?: string;
          nota_fiscal_id?: string | null;
          pedido_id: string;
          produto_id: string;
          quantidade_disponivel: number;
          quantidade_recebida: number;
          recebimento_id: string;
          sequencia: number;
        };
        Update: {
          codigo?: string;
          created_at?: string;
          custo_unitario?: number;
          fornecedor_id?: string;
          id?: string;
          nota_fiscal_id?: string | null;
          pedido_id?: string;
          produto_id?: string;
          quantidade_disponivel?: number;
          quantidade_recebida?: number;
          recebimento_id?: string;
          sequencia?: number;
        };
        Relationships: [
          {
            foreignKeyName: "lotes_fornecedor_id_fkey";
            columns: ["fornecedor_id"];
            isOneToOne: false;
            referencedRelation: "fornecedores";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lotes_nota_fiscal_id_fkey";
            columns: ["nota_fiscal_id"];
            isOneToOne: false;
            referencedRelation: "notas_fiscais";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lotes_pedido_id_fkey";
            columns: ["pedido_id"];
            isOneToOne: false;
            referencedRelation: "pedidos_compra";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lotes_produto_id_fkey";
            columns: ["produto_id"];
            isOneToOne: false;
            referencedRelation: "produtos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lotes_recebimento_id_fkey";
            columns: ["recebimento_id"];
            isOneToOne: false;
            referencedRelation: "recebimentos";
            referencedColumns: ["id"];
          },
        ];
      };
      notas_fiscais: {
        Row: {
          chave: string | null;
          created_at: string;
          data_emissao: string | null;
          fornecedor_id: string;
          id: string;
          numero: string | null;
          origem: "xml" | "chave" | "manual" | "sem_nota";
          quantidade_total: number | null;
          serie: string | null;
          valor_total: number | null;
          xml_path: string | null;
        };
        Insert: {
          chave?: string | null;
          created_at?: string;
          data_emissao?: string | null;
          fornecedor_id: string;
          id?: string;
          numero?: string | null;
          origem: "xml" | "chave" | "manual" | "sem_nota";
          quantidade_total?: number | null;
          serie?: string | null;
          valor_total?: number | null;
          xml_path?: string | null;
        };
        Update: {
          chave?: string | null;
          created_at?: string;
          data_emissao?: string | null;
          fornecedor_id?: string;
          id?: string;
          numero?: string | null;
          origem?: "xml" | "chave" | "manual" | "sem_nota";
          quantidade_total?: number | null;
          serie?: string | null;
          valor_total?: number | null;
          xml_path?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "notas_fiscais_fornecedor_id_fkey";
            columns: ["fornecedor_id"];
            isOneToOne: false;
            referencedRelation: "fornecedores";
            referencedColumns: ["id"];
          },
        ];
      };
      pedido_compra_itens: {
        Row: {
          created_at: string;
          id: string;
          pedido_id: string;
          preco_unitario: number;
          produto_id: string;
          quantidade: number;
          quantidade_recebida: number;
        };
        Insert: {
          created_at?: string;
          id?: string;
          pedido_id: string;
          preco_unitario: number;
          produto_id: string;
          quantidade: number;
          quantidade_recebida?: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          pedido_id?: string;
          preco_unitario?: number;
          produto_id?: string;
          quantidade?: number;
          quantidade_recebida?: number;
        };
        Relationships: [
          {
            foreignKeyName: "pedido_compra_itens_pedido_id_fkey";
            columns: ["pedido_id"];
            isOneToOne: false;
            referencedRelation: "pedidos_compra";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pedido_compra_itens_produto_id_fkey";
            columns: ["produto_id"];
            isOneToOne: false;
            referencedRelation: "produtos";
            referencedColumns: ["id"];
          },
        ];
      };
      pedidos_compra: {
        Row: {
          condicao_pagamento: string | null;
          cotacao_id: string;
          created_at: string;
          fornecedor_id: string;
          id: string;
          numero: number;
          observacao: string | null;
          status:
            | "aguardando_nf"
            | "recebido_parcial"
            | "recebido"
            | "cancelado";
          updated_at: string;
          valor_frete: number;
        };
        Insert: {
          condicao_pagamento?: string | null;
          cotacao_id: string;
          created_at?: string;
          fornecedor_id: string;
          id?: string;
          numero?: never;
          observacao?: string | null;
          status?:
            | "aguardando_nf"
            | "recebido_parcial"
            | "recebido"
            | "cancelado";
          updated_at?: string;
          valor_frete?: number;
        };
        Update: {
          condicao_pagamento?: string | null;
          cotacao_id?: string;
          created_at?: string;
          fornecedor_id?: string;
          id?: string;
          numero?: never;
          observacao?: string | null;
          status?:
            | "aguardando_nf"
            | "recebido_parcial"
            | "recebido"
            | "cancelado";
          updated_at?: string;
          valor_frete?: number;
        };
        Relationships: [
          {
            foreignKeyName: "pedidos_compra_cotacao_id_fkey";
            columns: ["cotacao_id"];
            isOneToOne: false;
            referencedRelation: "cotacoes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "pedidos_compra_fornecedor_id_fkey";
            columns: ["fornecedor_id"];
            isOneToOne: false;
            referencedRelation: "fornecedores";
            referencedColumns: ["id"];
          },
        ];
      };
      produtos: {
        Row: {
          categoria: string | null;
          codigo_barras: string | null;
          created_at: string;
          id: string;
          nome: string;
          // Gerado pelo banco (sequence): 'I00001', 'I00002', ...
          sku: string;
          status: "ativo" | "inativo";
          // Incrementado atomicamente ao registrar recebimento; não editar diretamente.
          ultimo_lote_seq: number;
          unidade: "un" | "kg" | "cx" | "l" | "pct";
          updated_at: string;
          variacao: string | null;
        };
        Insert: {
          categoria?: string | null;
          codigo_barras?: string | null;
          created_at?: string;
          id?: string;
          nome: string;
          sku?: string;
          status?: "ativo" | "inativo";
          ultimo_lote_seq?: number;
          unidade?: "un" | "kg" | "cx" | "l" | "pct";
          updated_at?: string;
          variacao?: string | null;
        };
        Update: {
          categoria?: string | null;
          codigo_barras?: string | null;
          created_at?: string;
          id?: string;
          nome?: string;
          sku?: string;
          status?: "ativo" | "inativo";
          ultimo_lote_seq?: number;
          unidade?: "un" | "kg" | "cx" | "l" | "pct";
          updated_at?: string;
          variacao?: string | null;
        };
        Relationships: [];
      };
      recebimento_itens: {
        Row: {
          created_at: string;
          id: string;
          lote_id: string | null;
          pedido_item_id: string;
          quantidade_recebida: number;
          recebimento_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          lote_id?: string | null;
          pedido_item_id: string;
          quantidade_recebida: number;
          recebimento_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          lote_id?: string | null;
          pedido_item_id?: string;
          quantidade_recebida?: number;
          recebimento_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "recebimento_itens_lote_id_fkey";
            columns: ["lote_id"];
            isOneToOne: false;
            referencedRelation: "lotes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "recebimento_itens_pedido_item_id_fkey";
            columns: ["pedido_item_id"];
            isOneToOne: false;
            referencedRelation: "pedido_compra_itens";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "recebimento_itens_recebimento_id_fkey";
            columns: ["recebimento_id"];
            isOneToOne: false;
            referencedRelation: "recebimentos";
            referencedColumns: ["id"];
          },
        ];
      };
      recebimentos: {
        Row: {
          created_at: string;
          id: string;
          nota_fiscal_id: string | null;
          // Sequencial legível, gerado pelo banco (identity).
          numero: number;
          observacao: string | null;
          pedido_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          nota_fiscal_id?: string | null;
          numero?: never;
          observacao?: string | null;
          pedido_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          nota_fiscal_id?: string | null;
          numero?: never;
          observacao?: string | null;
          pedido_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "recebimentos_nota_fiscal_id_fkey";
            columns: ["nota_fiscal_id"];
            isOneToOne: false;
            referencedRelation: "notas_fiscais";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "recebimentos_pedido_id_fkey";
            columns: ["pedido_id"];
            isOneToOne: false;
            referencedRelation: "pedidos_compra";
            referencedColumns: ["id"];
          },
        ];
      };
      requisicao_itens: {
        Row: {
          created_at: string;
          id: string;
          produto_id: string;
          quantidade: number;
          requisicao_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          produto_id: string;
          quantidade: number;
          requisicao_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          produto_id?: string;
          quantidade?: number;
          requisicao_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "requisicao_itens_produto_id_fkey";
            columns: ["produto_id"];
            isOneToOne: false;
            referencedRelation: "produtos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "requisicao_itens_requisicao_id_fkey";
            columns: ["requisicao_id"];
            isOneToOne: false;
            referencedRelation: "requisicoes";
            referencedColumns: ["id"];
          },
        ];
      };
      requisicoes: {
        Row: {
          created_at: string;
          id: string;
          // Sequencial legível, gerado pelo banco (identity).
          numero: number;
          observacao: string | null;
          status:
            | "pendente"
            | "em_cotacao"
            | "cotada"
            | "concluida"
            | "cancelada";
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          numero?: never;
          observacao?: string | null;
          status?:
            | "pendente"
            | "em_cotacao"
            | "cotada"
            | "concluida"
            | "cancelada";
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          numero?: never;
          observacao?: string | null;
          status?:
            | "pendente"
            | "em_cotacao"
            | "cotada"
            | "concluida"
            | "cancelada";
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      vw_estoque: {
        Row: {
          custo_medio: number | null;
          lotes_ativos: number | null;
          nome: string | null;
          produto_id: string | null;
          quantidade_disponivel: number | null;
          sku: string | null;
          unidade: string | null;
          variacao: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      create_cotacao: {
        Args: {
          p_requisicao_id: string;
          p_fornecedor_ids: string[];
          p_observacao?: string | null;
        };
        Returns: {
          created_at: string;
          id: string;
          observacao: string | null;
          requisicao_id: string;
          status: "aberta" | "fechada" | "cancelada";
          updated_at: string;
        };
      };
      create_requisicao: {
        // p_observacao aceita null (a função faz o coalesce internamente).
        Args: { p_itens: Json; p_observacao: string | null };
        Returns: {
          created_at: string;
          id: string;
          numero: number;
          observacao: string | null;
          status:
            | "pendente"
            | "em_cotacao"
            | "cotada"
            | "concluida"
            | "cancelada";
          updated_at: string;
        };
      };
      fechar_cotacao: {
        Args: { p_cotacao_id: string };
        Returns: Json;
      };
      registrar_recebimento: {
        Args: {
          p_pedido_id: string;
          p_nota_fiscal_id: string | null;
          p_observacao: string | null;
          p_itens: Json;
        };
        Returns: {
          created_at: string;
          id: string;
          nota_fiscal_id: string | null;
          numero: number;
          observacao: string | null;
          pedido_id: string;
        };
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
