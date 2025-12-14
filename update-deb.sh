#!/bin/bash

# Script para atualizar o NoteFlow AI no sistema

DEB_FILE="dist-packages/noteflow-ai_1.0.0_amd64.deb"

if [ ! -f "$DEB_FILE" ]; then
    echo "❌ Erro: Arquivo $DEB_FILE não encontrado!"
    echo "Execute 'npm run package:linux' primeiro para gerar o pacote."
    exit 1
fi

echo "🔄 Atualizando NoteFlow AI..."
echo ""

# Verificar se está instalado
if dpkg -l | grep -q "noteflow-ai"; then
    echo "📦 Versão antiga encontrada. Desinstalando..."
    sudo dpkg -r noteflow-ai 2>/dev/null || true
fi

echo "📥 Instalando nova versão..."
sudo dpkg -i "$DEB_FILE"

echo "🔧 Corrigindo dependências..."
sudo apt-get install -f -y

echo ""
echo "✅ Atualização concluída!"
echo "🚀 Você pode iniciar o NoteFlow AI pelo menu de aplicativos ou executando: noteflow-ai"
