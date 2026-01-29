import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, FlatList, Image, TouchableOpacity, 
  TextInput, Alert, StatusBar, ActivityIndicator, ScrollView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- CORES ---
const COR_PRIMARIA = '#E91E63'; // Rosa Chef
const COR_FUNDO = '#F5F5F5';

export default function App() {
  // --- ESTADOS ---
  const [tela, setTela] = useState('HOME'); 
  const [receitas, setReceitas] = useState([]);
  const [loading, setLoading] = useState(true);

  // Formulário
  const [nome, setNome] = useState('');
  const [tempo, setTempo] = useState('');
  const [ingredientes, setIngredientes] = useState('');
  const [modoPreparo, setModoPreparo] = useState('');
  const [foto, setFoto] = useState(null);
  
  // Detalhes
  const [itemAtual, setItemAtual] = useState(null);

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const json = await AsyncStorage.getItem('chef_luis_db_v3');
      if (json) setReceitas(JSON.parse(json));
      setLoading(false);
    } catch (e) { setLoading(false); }
  };

  const salvar = async () => {
    if (!nome) return Alert.alert('Atenção', 'Coloque o nome do prato!');
    
    const novoItem = {
      id: Date.now().toString(),
      nome,
      tempo: tempo || 'Tempo indefinido',
      ingredientes: ingredientes || 'Sem ingredientes listados.',
      modoPreparo: modoPreparo || 'Sem modo de preparo.',
      imagem: foto
    };

    const novaLista = [novoItem, ...receitas];
    setReceitas(novaLista);
    await AsyncStorage.setItem('chef_luis_db_v3', JSON.stringify(novaLista));
    
    // Limpar
    setNome(''); setTempo(''); setIngredientes(''); setModoPreparo(''); setFoto(null);
    setTela('HOME');
  };

  const tirarFoto = async () => {
    let r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!r.canceled) setFoto(r.assets[0].uri);
  };

  const deletar = async (id) => {
    const novaLista = receitas.filter(i => i.id !== id);
    setReceitas(novaLista);
    await AsyncStorage.setItem('chef_luis_db_v3', JSON.stringify(novaLista));
    setTela('HOME');
  };

  if (loading) return <ActivityIndicator size="large" color={COR_PRIMARIA} style={{flex:1}} />;

  // --- AQUI ESTÁ A CORREÇÃO DO TECLADO ---
  // Usamos "Early Return" (Retorno Antecipado). 
  // O React não recria a tela, apenas atualiza os dados.

  // 1. TELA ADICIONAR (Formulário)
  if (tela === 'ADD') {
    return (
      <View style={styles.flex}>
        <StatusBar barStyle="light-content" backgroundColor={COR_PRIMARIA} />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setTela('HOME')}>
            <Ionicons name="arrow-back" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.titulo}>Nova Receita</Text>
          <View style={{width: 28}}/>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <TouchableOpacity style={styles.fotoBox} onPress={tirarFoto}>
            {foto ? (
              <Image source={{ uri: foto }} style={{ width: '100%', height: '100%' }} />
            ) : (
              <View style={{ alignItems: 'center' }}>
                <Ionicons name="camera" size={40} color="#999" />
                <Text style={{ color: '#999' }}>Toque para Foto</Text>
              </View>
            )}
          </TouchableOpacity>

          <Text style={styles.label}>Nome do Prato</Text>
          <TextInput 
            style={styles.input} 
            value={nome} 
            onChangeText={(t) => setNome(t)} 
            placeholder="Ex: Strogonoff" 
          />

          <Text style={styles.label}>Tempo</Text>
          <TextInput 
            style={styles.input} 
            value={tempo} 
            onChangeText={(t) => setTempo(t)} 
            placeholder="Ex: 30 min" 
          />

          <Text style={styles.label}>Ingredientes</Text>
          <TextInput 
            style={[styles.input, styles.inputGrande]} 
            value={ingredientes} 
            onChangeText={(t) => setIngredientes(t)} 
            placeholder="Lista de ingredientes..." 
            multiline={true}
          />

          <Text style={styles.label}>Modo de Preparo</Text>
          <TextInput 
            style={[styles.input, styles.inputGrande]} 
            value={modoPreparo} 
            onChangeText={(t) => setModoPreparo(t)} 
            placeholder="Passo a passo..." 
            multiline={true}
          />

          <TouchableOpacity style={styles.btn} onPress={salvar}>
            <Text style={styles.btnText}>SALVAR TUDO</Text>
          </TouchableOpacity>
          <View style={{height: 50}}/>
        </ScrollView>
      </View>
    );
  }

  // 2. TELA DETALHES
  if (tela === 'DETALHES') {
    return (
      <View style={styles.flex}>
        <StatusBar barStyle="light-content" backgroundColor={COR_PRIMARIA} />
        <ScrollView>
          <Image 
            source={{ uri: itemAtual.imagem || 'https://via.placeholder.com/300' }} 
            style={{ width: '100%', height: 300, backgroundColor: '#DDD' }} 
          />
          
          <View style={styles.detalhesBody}>
            <Text style={styles.tituloG}>{itemAtual.nome}</Text>
            
            <View style={styles.tagTempo}>
               <Ionicons name="time-outline" size={20} color={COR_PRIMARIA} />
               <Text style={{ fontSize: 16, color: '#333', marginLeft: 5 }}>{itemAtual.tempo}</Text>
            </View>

            <View style={styles.divisor} />

            <Text style={styles.secaoTitulo}>🛒 Ingredientes</Text>
            <Text style={styles.textoCorpo}>{itemAtual.ingredientes}</Text>

            <View style={styles.divisor} />

            <Text style={styles.secaoTitulo}>🔥 Modo de Preparo</Text>
            <Text style={styles.textoCorpo}>{itemAtual.modoPreparo}</Text>

            <TouchableOpacity style={styles.btnDelete} onPress={() => deletar(itemAtual.id)}>
              <Text style={styles.btnText}>Excluir Receita</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <TouchableOpacity style={styles.backFloat} onPress={() => setTela('HOME')}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>
    );
  }

  // 3. TELA HOME (Padrão)
  return (
    <View style={styles.flex}>
      <StatusBar barStyle="light-content" backgroundColor={COR_PRIMARIA} />
      <View style={styles.header}>
        <Text style={styles.titulo}>Chef Luis 👨‍🍳</Text>
      </View>
      
      <FlatList
        data={receitas}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        ListEmptyComponent={<Text style={styles.vazio}>Nenhuma receita. {"\n"} Clique no + para começar!</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => { setItemAtual(item); setTela('DETALHES'); }}>
            <Image 
              source={{ uri: item.imagem || 'https://via.placeholder.com/150' }} 
              style={styles.imgCard} 
            />
            <View style={{ padding: 15 }}>
              <Text style={styles.cardTitulo}>{item.nome}</Text>
              <Text style={{ color: '#666' }}>⏱ {item.tempo}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
      
      <TouchableOpacity style={styles.fab} onPress={() => setTela('ADD')}>
        <Ionicons name="add" size={32} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COR_FUNDO },
  header: { height: 90, backgroundColor: COR_PRIMARIA, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', padding: 20, paddingBottom: 15 },
  titulo: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  
  card: { backgroundColor: '#FFF', borderRadius: 15, marginBottom: 15, overflow: 'hidden', elevation: 3 },
  imgCard: { width: '100%', height: 180, backgroundColor: '#EEE' },
  cardTitulo: { fontSize: 18, fontWeight: 'bold' },
  vazio: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#999' },
  
  fab: { position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30, backgroundColor: COR_PRIMARIA, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  
  fotoBox: { height: 200, backgroundColor: '#E0E0E0', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 20, overflow: 'hidden' },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 5, marginTop: 10, color: '#333' },
  input: { backgroundColor: '#FFF', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#DDD' },
  inputGrande: { height: 100, textAlignVertical: 'top' },
  
  btn: { backgroundColor: COR_PRIMARIA, padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 30 },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  
  backFloat: { position: 'absolute', top: 40, left: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  detalhesBody: { flex: 1, backgroundColor: '#FFF', marginTop: -20, borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 25, minHeight: 500 },
  tituloG: { fontSize: 28, fontWeight: 'bold', marginBottom: 10, color: '#222' },
  tagTempo: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  divisor: { height: 1, backgroundColor: '#EEE', marginVertical: 20 },
  secaoTitulo: { fontSize: 20, fontWeight: 'bold', color: COR_PRIMARIA, marginBottom: 10 },
  textoCorpo: { fontSize: 16, lineHeight: 24, color: '#444' },
  btnDelete: { backgroundColor: '#FF4757', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 40, marginBottom: 20 }
});