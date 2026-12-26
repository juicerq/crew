#!/usr/bin/env bash
echo "empacotando 1.8.0"
sleep 17
echo "enviando imagem"
sleep 21
echo "trocando tráfego"
sleep 13
echo "smoke test: GET /health respondeu 503"
echo "release falhou, versão 1.8.0 não foi publicada"
exit 1
