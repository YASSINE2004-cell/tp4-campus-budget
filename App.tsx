
import React, { useRef, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

type Filtre = 'Toutes' | 'En attente';

const BUDGET = 200;
export default function App() {
const [depenses, setDepenses] = useState<Depense[]>([
 { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
 { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
 { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
 { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
]);


  const [libelle, setLibelle] = useState('');
  const [montantTexte, setMontantTexte] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');

  const [message, setMessage] = useState('');
  const [editionId, setEditionId] = useState<number | null>(null);

  const [filtre, setFiltre] = useState<Filtre>('Toutes');

  const prochainId = useRef(5);

  function reinitialiser() {
    setLibelle('');
    setMontantTexte('');
    setCategorie('Cours');
    setEditionId(null);
  }

  function enregistrer() {
const nom = libelle.trim();
const montantNet = montantTexte.trim();

if (nom.length === 0) {
setMessage('Erreur : saisissez un libellé.');
return;
}

const formatValide = /^\d+([.,]\d{1,2})?$/.test(montantNet);

if (!formatValide) {
setMessage('Erreur : montant invalide. Maximum 2 décimales.');
return;
}

const montant = Number(montantNet.replace(',', '.'));

if (!Number.isFinite(montant) || montant <= 0) {
setMessage('Erreur : le montant doit être supérieur à zéro.');
return;
}

if (editionId !== null) {

setDepenses((avant) =>
  avant.map((d) =>
  d.id === editionId
? { ...d, libelle: nom, montant, categorie }
: d
));

setMessage('Dépense modifiée avec succès.');

} else {

      const nouvelle: Depense = {
        id: prochainId.current++,
        libelle: nom,
        montant,
        categorie,
        validee: false,
      };

      setDepenses((avant) => [...avant, nouvelle]);

      setMessage('Dépense ajoutée avec succès.');
    }

    reinitialiser();
  }

  function changerStatut(id: number) {
setDepenses((avant) => avant.map((d) =>
        
d.id === id
? { ...d, validee: !d.validee }
: d
));

setMessage('Statut mis à jour.');
}

  function supprimer(id: number) {
setDepenses((avant) =>
avant.filter((d) => d.id !== id)
);

 if (editionId === id) {
reinitialiser();
}

    setMessage('Dépense supprimée.');
  }


  function modifier(d: Depense) {

    setLibelle(d.libelle);
    setMontantTexte(String(d.montant));
    setCategorie(d.categorie);
    setEditionId(d.id);

    setMessage('Mode modification activé.');
  }
  const total = depenses.reduce(
    (somme, d) => somme + d.montant, 0
  );

  const totalValide = depenses
    .filter((d) => d.validee)
    .reduce((somme, d) => somme + d.montant, 0);

  const totalAttente = depenses
    .filter((d) => !d.validee)
    .reduce((somme, d) => somme + d.montant, 0);

  const reste = BUDGET - total;

  const depensesFiltrees = filtre === 'Toutes'
    ? depenses
    : depenses.filter((d) => !d.validee);

  function formatMontant(valeur: number) {
    return valeur.toLocaleString('fr-FR', {
      maximumFractionDigits: 2,
    });
  }

  return (
    <View style={styles.container}>

      <FlatList
        data={depensesFiltrees}
        keyExtractor={(item) => String(item.id)}

        ListHeaderComponent={
          <View>

            <Text style={styles.titre}>CampusBudget</Text>

            <Text style={styles.sousTitre}>
              Gestion des dépenses étudiantes
            </Text>
            <View style={styles.stats}>

              <Text style={styles.stat}>
                Nombre : {depenses.length}
              </Text>

              <Text style={styles.stat}>
                Total : {formatMontant(total)} MAD
              </Text>

              <Text style={styles.stat}>
                Validé : {formatMontant(totalValide)} MAD
              </Text>

              <Text style={styles.stat}>
                En attente : {formatMontant(totalAttente)} MAD
              </Text>

              <Text style={[
                styles.budget,
                reste < 0 && styles.depasse
              ]}>
                {reste >= 0
                  ? `Budget restant : ${formatMontant(reste)} MAD`
                  : `Budget dépassé de ${formatMontant(-reste)} MAD`
                }
              </Text>

            </View>

          <View style={styles.formulaire}>

              <Text style={styles.titreForm}>
                {editionId !== null
                  ? 'Modifier une dépense'
                  : 'Nouvelle dépense'}
              </Text>

              <Text style={styles.label}>Libellé</Text>

              <TextInput
                style={styles.input}
                value={libelle}
                onChangeText={setLibelle}
                placeholder="Ex. : Photocopies"
              />

              <Text style={styles.label}>Montant (MAD)</Text>

              <TextInput
                style={styles.input}
                value={montantTexte}
                onChangeText={setMontantTexte}
                placeholder="Ex. : 30 ou 12,5"
                keyboardType="decimal-pad"
              />

              <Text style={styles.label}>Catégorie</Text>

              <View style={styles.categories}>
                {(['Cours', 'Transport', 'Vie'] as Categorie[]).map((cat) => (
                  <Pressable
                    key={cat}
                    style={[
                      styles.boutonCategorie,
                      categorie === cat && styles.categorieActive
                    ]}
                    onPress={() => setCategorie(cat)}
                  >
                    <Text style={[
                      styles.texteCategorie,
                      categorie === cat && styles.texteActif
                    ]}>
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Pressable
                style={styles.boutonAjouter}
                onPress={enregistrer}
              >
                <Text style={styles.texteBouton}>
                  {editionId !== null ? 'Enregistrer' : 'Ajouter'}
                </Text>
              </Pressable>

              {editionId !== null && (
                <Pressable
                  style={styles.boutonAnnuler}
                  onPress={() => {
                    reinitialiser();
                    setMessage('Modification annulée.');
                  }}
                >
                  <Text style={styles.texteBouton}>
                    Annuler
                  </Text>
                </Pressable>
              )}

              <Text style={styles.message}>{message}</Text>

            </View>
            <Text style={styles.titreListe}>
              Liste des dépenses
            </Text>

            <View style={styles.filtres}>

              {(['Toutes', 'En attente'] as Filtre[]).map((f) => (
                <Pressable
                  key={f}
                  style={[
                    styles.boutonFiltre,
                    filtre === f && styles.filtreActif
                  ]}
                  onPress={() => setFiltre(f)}
                >
                  <Text style={[
                    styles.texteFiltre,
                    filtre === f && styles.texteActif
                  ]}>
                    {f}
                  </Text>
                </Pressable>
              ))}

            </View>

          </View>
        }

        renderItem={({ item }) => (

          <View style={styles.carte}>

            <Text style={styles.nom}>
              {item.libelle}
            </Text>

            <Text style={styles.montant}>
              {formatMontant(item.montant)} MAD
            </Text>

            <Text style={styles.categorieTexte}>
              Catégorie : {item.categorie}
            </Text>

            <Text style={[
              styles.statut,
              item.validee ? styles.validee : styles.attente
            ]}>
              {item.validee ? 'Validée' : 'En attente'}
            </Text>

            <View style={styles.actions}>

              <Pressable
                style={styles.boutonAction}
                onPress={() => changerStatut(item.id)}
              >
                <Text style={styles.texteAction}>
                  {item.validee ? 'Remettre en attente' : 'Valider'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.boutonAction}
                onPress={() => modifier(item)}
              >
                <Text style={styles.texteAction}>
                  Modifier
                </Text>
              </Pressable>

              <Pressable
                style={styles.boutonSupprimer}
                onPress={() => supprimer(item.id)}
              >
                <Text style={styles.texteAction}>
                  Supprimer
                </Text>
              </Pressable>

            </View>

          </View>
        )}

        ListEmptyComponent={
          <Text style={styles.vide}>
            Aucune dépense à afficher.
          </Text>
        }

      />

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    paddingTop: 45,
  },

  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1D4ED8',
    textAlign: 'center',
  },

  sousTitre: {
    textAlign: 'center',
    color: '#666',
    marginBottom: 15,
  },

  stats: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    gap: 8,
  },

  stat: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },

  budget: {
    color: 'green',
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 5,
  },

  depasse: {
    color: 'red',
  },

  formulaire: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },

  titreForm: {
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1D4ED8',
  },

  label: {
    fontWeight: '600',
    marginBottom: 5,
    marginTop: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 8,
    padding: 11,
    backgroundColor: '#FAFAFA',
  },

  categories: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 12,
  },

  boutonCategorie: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2563EB',
    alignItems: 'center',
  },

  categorieActive: {
    backgroundColor: '#2563EB',
  },

  texteCategorie: {
    color: '#2563EB',
    fontWeight: '600',
  },

  texteActif: {
    color: 'white',
  },

  boutonAjouter: {
    backgroundColor: '#2563EB',
    padding: 13,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },

  boutonAnnuler: {
    backgroundColor: '#64748B',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },

  texteBouton: {
    color: 'white',
    fontWeight: 'bold',
  },

  message: {
    color: '#2563EB',
    marginTop: 10,
  },

  titreListe: {
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 12,
  },

  filtres: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },

  boutonFiltre: {
    flex: 1,
    padding: 11,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2563EB',
    alignItems: 'center',
  },

  filtreActif: {
    backgroundColor: '#2563EB',
  },

  texteFiltre: {
    color: '#2563EB',
    fontWeight: 'bold',
  },

  carte: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    gap: 7,
  },

  nom: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#222',
  },

  montant: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#2563EB',
  },

  categorieTexte: {
    color: '#555',
  },

  statut: {
    fontWeight: 'bold',
  },

  validee: {
    color: 'green',
  },

  attente: {
    color: '#D97706',
  },

  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 8,
  },

  boutonAction: {
    backgroundColor: '#2563EB',
    padding: 9,
    borderRadius: 7,
  },

  boutonSupprimer: {
    backgroundColor: '#DC2626',
    padding: 9,
    borderRadius: 7,
  },

  texteAction: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },

  vide: {
    textAlign: 'center',
    color: '#777',
    padding: 25,
  },

});
